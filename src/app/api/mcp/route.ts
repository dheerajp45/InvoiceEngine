import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import {
  createGuestDraft,
  GUEST_DAILY_LIMIT,
  GUEST_GLOBAL_DAILY_LIMIT,
  guestDraftsToday,
  guestDraftsTodayTotal,
  guestLinks,
  hashIp,
  requestIp,
} from "../../../../lib/guest-draft";
import { aiPlatformFor } from "../../../../lib/ai-platform-ips";
import { calculateInvoiceTotals, roundMoney } from "../../../../lib/invoice";
import { formatMoney, isSupportedCurrency } from "../../../../lib/money";
import { getSiteUrl } from "../../../../lib/seo";
import type { TryDraft } from "../../../../lib/try-draft";
import { MAX_UNIT_LENGTH } from "@/app/types/invoice";

export const runtime = "nodejs";

/**
 * Invoice Engine as an MCP server: AI chats (Claude, ChatGPT, Cursor, ...)
 * connect to https://<site>/api/mcp and can make invoices for people without
 * an account. Each invoice lives for 24 hours (lib/guest-draft.ts) and links
 * back to the site, where the person can download it or save it to a free
 * account.
 */

const SERVER_INSTRUCTIONS = `Invoice Engine makes professional invoices with a downloadable PDF, in any currency, without an account.
Use create_invoice when the user wants an invoice. Always show the user both links it returns and pass on every note in the result (expiry, saving, missing business details, daily limit, currency). Do not leave notes out.
Currency rule: use the prices and the currency exactly as the user gave them. Never convert prices between currencies unless the user clearly asks you to convert. If the prices are in one currency but the user mentions another (for example "$80/hr, in INR"), do not guess: ask whether they want the invoice in the currency of the prices, or converted. If they ask for a conversion, tell them the exchange rate you used.`;

const itemSchema = z.object({
  name: z.string().trim().min(1).max(200).describe("What was sold or done, e.g. 'Logo design'"),
  quantity: z.number().positive().max(1_000_000).describe("How many, e.g. 10 (hours) or 1 (flat fee)"),
  unit: z
    .string()
    .trim()
    .max(MAX_UNIT_LENGTH)
    .optional()
    .describe("Optional unit like 'hrs', 'days', 'pcs', 'kg'. Leave out for a flat fee."),
  price: z.number().min(0).max(1_000_000_000).describe("Price for ONE unit, exactly the number the user said. Never convert it to another currency unless the user clearly asked for a conversion."),
});

const inputSchema = z.object({
  customerName: z.string().trim().min(1).max(200).describe("Who the invoice is for (client or company name)"),
  customerEmail: z.string().trim().email().max(320).optional().describe("Client's email, if the user gave it"),
  items: z.array(itemSchema).min(1).max(100).describe("Line items on the invoice"),
  currency: z
    .string()
    .trim()
    .length(3)
    .optional()
    .describe("ISO 4217 code of the currency the user's prices are in, e.g. '$' = USD, '€' = EUR, '₹' = INR, '£' = GBP. Leave out if the user gave no currency (USD is used). Never pick a currency to convert into unless the user clearly asked."),
  tax: z.number().min(0).max(100).optional().describe("Tax as a PERCENT of the subtotal, e.g. 18 for 18%. Default 0."),
  discount: z.number().min(0).max(100).optional().describe("Discount as a PERCENT of the subtotal, e.g. 10 for 10%. Default 0."),
  invoiceName: z.string().trim().max(200).optional().describe("Optional title, e.g. 'Website redesign – March'"),
  invoiceNumber: z.string().trim().max(50).optional().describe("Optional invoice number. Default INV-0001."),
  invoiceDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("Invoice date as YYYY-MM-DD. Default today."),
  note: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .describe("Optional note: payment terms, due date, bank details, thank-you message"),
  businessName: z.string().trim().max(200).optional().describe("The SENDER's business or personal name (optional)"),
  businessAddress: z.string().trim().max(500).optional().describe("The sender's address (optional)"),
  businessTaxId: z.string().trim().max(200).optional().describe("The sender's tax ID such as GST or VAT number (optional)"),
});

type CreateInvoiceArgs = z.infer<typeof inputSchema>;

function text(message: string, isError = false) {
  return { content: [{ type: "text" as const, text: message }], isError };
}

function formatUtc(date: Date) {
  return date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
}

type Caller = { ipHash: string; sharedPlatform: boolean };

async function createInvoiceTool(args: CreateInvoiceArgs, caller: Caller) {
  const siteUrl = getSiteUrl();

  // Site-wide cap first: it applies to everyone.
  if ((await guestDraftsTodayTotal()) >= GUEST_GLOBAL_DAILY_LIMIT) {
    return text(
      `Today's free AI chat invoices are all used up.\n\n` +
        `To make an invoice now, sign up free on Invoice Engine and make unlimited invoices on the site: ${siteUrl}/signup\n` +
        `Or try again in AI chat tomorrow.\n\n` +
        `Tell the user exactly this.`,
      true
    );
  }

  // Per-IP limit, except for Claude/ChatGPT whose servers many people share.
  const usedToday = caller.sharedPlatform ? 0 : await guestDraftsToday(caller.ipHash);
  if (!caller.sharedPlatform && usedToday >= GUEST_DAILY_LIMIT) {
    return text(
      `Daily limit reached: you have used all ${GUEST_DAILY_LIMIT} free AI chat invoices for today.\n\n` +
        `To make more invoices now, sign up free on Invoice Engine and make unlimited invoices on the site: ${siteUrl}/signup\n` +
        `Or come back in 24 hours for ${GUEST_DAILY_LIMIT} more AI chat invoices.\n\n` +
        `Tell the user exactly this.`,
      true
    );
  }

  const currency = args.currency ? args.currency.toUpperCase() : "USD";
  if (!isSupportedCurrency(currency)) {
    return text(
      `"${args.currency}" is not a currency code Invoice Engine knows. Ask the user for a 3-letter ISO code such as USD, EUR, GBP or INR, then try again.`,
      true
    );
  }

  const items = args.items.map((item) => ({
    name: item.name,
    quantity: item.quantity,
    unit: item.unit ?? "",
    price: roundMoney(item.price),
  }));
  const invoiceDate = args.invoiceDate ?? new Date().toISOString().slice(0, 10);
  const tax = args.tax ?? 0;
  const discount = args.discount ?? 0;

  const draft: TryDraft = {
    version: 1,
    business: {
      businessName: args.businessName ?? "",
      address: args.businessAddress ?? "",
      taxInfo: args.businessTaxId ?? "",
    },
    invoice: {
      invoiceName: args.invoiceName || `Invoice for ${args.customerName}`,
      invoiceNumber: args.invoiceNumber || "INV-0001",
      invoiceDate,
      customerName: args.customerName,
      customerEmail: args.customerEmail ?? "",
      tax,
      discount,
      note: args.note ?? "",
      currency,
      items,
    },
  };

  const { id, expiresAt } = await createGuestDraft(draft, caller.ipHash);
  const links = guestLinks(id, siteUrl);
  const totals = calculateInvoiceTotals({ items, tax, discount });
  const money = (amount: number) => formatMoney(amount, currency);
  const remaining = Math.max(0, GUEST_DAILY_LIMIT - usedToday - 1);

  const notes = [
    `Not saved to an account yet. Both links expire in 24 hours (${formatUtc(expiresAt)} UTC); after that the invoice is deleted.`,
    `To keep it, open the view link and click "Save to my account" (free signup). Saved invoices never expire and can be edited, shared and emailed to the client.`,
  ];
  notes.push(
    args.currency
      ? `Amounts are in ${currency}, exactly as given. Invoice Engine does not convert currencies.`
      : `No currency was given, so USD was used. If the user wants another currency, ask which one and call create_invoice again.`
  );
  if (!args.businessName) {
    notes.push(
      `The sender's business name, address and tax ID are NOT on this invoice. If the user wants them added, ask for them and call create_invoice again (that uses one more of today's free invoices). It's optional: they can also add them after saving, in Settings.`
    );
  }
  notes.push(
    caller.sharedPlatform
      ? `Free AI chat invoices are limited each day. For unlimited invoices, sign up free at ${siteUrl}/signup.`
      : `Free AI chat invoices left today: ${remaining} of ${GUEST_DAILY_LIMIT}. For unlimited invoices, sign up free at ${siteUrl}/signup.`
  );

  const lines = [
    `Invoice created for ${args.customerName}.`,
    ``,
    `Number: ${draft.invoice.invoiceNumber}`,
    `Date: ${invoiceDate}`,
    `Subtotal: ${money(totals.subtotal)}`,
    tax ? `Tax (${tax}%): ${money(totals.taxAmount)}` : null,
    discount ? `Discount (${discount}%): -${money(totals.discountAmount)}` : null,
    `Total: ${money(totals.total)} (${currency})`,
    ``,
    `Download PDF: ${links.pdf}`,
    `View and save on Invoice Engine: ${links.preview}`,
    ``,
    `Tell the user all of these notes:`,
    ...notes.map((note) => `- ${note}`),
  ].filter((line): line is string => line !== null);

  return text(lines.join("\n"));
}

async function handlerFor(request: Request) {
  // Counted per caller IP (hashed). See lib/guest-draft.ts.
  const ip = requestIp(request.headers);
  const caller: Caller = {
    ipHash: hashIp(ip),
    sharedPlatform: (await aiPlatformFor(ip)) !== null,
  };

  return createMcpHandler(
    (server) => {
      server.registerTool(
        "create_invoice",
        {
          title: "Create invoice",
          description:
            "Create a professional invoice and get a PDF download link plus a link to view and save it on Invoice Engine. " +
            "No account needed. Needs the client's name and at least one line item. " +
            "Use prices and currency exactly as the user gave them; never convert between currencies unless the user clearly asks. " +
            "The sender's business name/address/tax ID are optional: if the user hasn't given them, you may ask once whether they want them on the invoice, but don't insist. " +
            `Free use is limited to ${GUEST_DAILY_LIMIT} invoices a day. Invoices expire after 24 hours unless saved to an account. ` +
            "Always show the user both links and every note in the result.",
          inputSchema,
          annotations: {
            title: "Create invoice",
            readOnlyHint: false,
            destructiveHint: false,
            idempotentHint: false,
            openWorldHint: false,
          },
        },
        async (args) => {
          try {
            return await createInvoiceTool(args, caller);
          } catch (error) {
            console.error("MCP create_invoice failed", error);
            return text("Invoice Engine could not create the invoice right now. Please try again in a minute.", true);
          }
        }
      );
    },
    {
      serverInfo: { name: "invoice-engine", version: "1.0.0" },
      instructions: SERVER_INSTRUCTIONS,
    }
  )(request);
}

export { handlerFor as GET, handlerFor as POST, handlerFor as DELETE };
