import { createMcpHandler } from "mcp-handler";
import { requireMcpAuth } from "@better-auth/mcp";
import { z } from "zod";
import { auth, MCP_RESOURCE } from "../../../../lib/auth";
import { ensureBusinessSettings, isBusinessProfileComplete } from "../../../../lib/business";
import { calculateInvoiceTotals, roundMoney } from "../../../../lib/invoice";
import { createInvoiceForUser } from "../../../../lib/invoice-service";
import { allocateInvoiceNumber } from "../../../../lib/invoice-number";
import { MCP_DAILY_LIMIT } from "../../../../lib/mcp-limits";
import { formatMoney, isSupportedCurrency } from "../../../../lib/money";
import { prisma } from "../../../../lib/prisma";
import { getSiteUrl } from "../../../../lib/seo";
import { MAX_UNIT_LENGTH } from "@/app/types/invoice";
import { hasActiveConsent } from "../../../../lib/oauth-revoke";
import { checkRateLimit } from "../../../../lib/rate-limit";

export const runtime = "nodejs";

/**
 * Invoice Engine as an MCP server for signed-in users. AI tools (ChatGPT,
 * Claude, Cursor, ...) connect to /api/mcp, the person signs in and allows
 * access (/signin, /consent, via Better Auth's MCP plugin in lib/auth.ts), and
 * the tools below then work inside that person's account.
 */

const SERVER_INSTRUCTIONS = `Invoice Engine makes, finds and copies invoices in the user's Invoice Engine account. Every invoice is saved to their account.
Always show the user the links a tool returns and pass on every note in the result (currency, missing business details, daily limit). Do not leave notes out.
Currency rule: use prices and currency exactly as the user gave them. Never convert prices between currencies unless the user clearly asks you to convert. If the prices are in one currency but the user mentions another (for example "$80/hr, in INR"), do not guess: ask whether they want the invoice in the currency of the prices, or converted. If they ask for a conversion, tell them the exchange rate you used.
To change or delete an invoice, or email it to a client, send the user to the invoice's "Open in Invoice Engine" link: these tools can't do that.`;

type Ctx = { userId: string; siteUrl: string };

function text(message: string, isError = false) {
  return { content: [{ type: "text" as const, text: message }], isError };
}

function linkLines(siteUrl: string, invoice: { id: string; publicId: string }) {
  return [
    `Open in Invoice Engine (edit, email, delete): ${siteUrl}/invoice/${invoice.id}`,
    `Download PDF: ${siteUrl}/api/share/${invoice.publicId}/pdf`,
    `Client share link (read-only, anyone with the link can view): ${siteUrl}/share/${invoice.publicId}`,
  ];
}

async function findInvoice(userId: string, ref: string) {
  const value = ref.trim();
  const byId = await prisma.invoice.findFirst({
    where: { id: value, userId },
    include: { items: true },
  });
  if (byId) return byId;
  // Older invoices can share a number. Only answer when it's unambiguous;
  // otherwise the tools ask the AI to pick by id (see ambiguousNumber).
  const matches = await prisma.invoice.findMany({
    where: { userId, invoiceNumber: { equals: value, mode: "insensitive" } },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  return matches.length === 1 ? matches[0] : null;
}

/** When a number matches several invoices: a short list to choose from by id. */
async function ambiguousNumber(userId: string, ref: string) {
  const matches = await prisma.invoice.findMany({
    where: { userId, invoiceNumber: { equals: ref.trim(), mode: "insensitive" } },
    select: { id: true, customerName: true, invoiceDate: true, currency: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  if (matches.length < 2) return null;
  const rows = matches.map(
    (m) => `- id ${m.id}: ${m.customerName}, ${day(m.invoiceDate)}${m.currency ? `, ${m.currency}` : ""}`
  );
  return text(
    [
      `Several invoices are numbered "${ref.trim()}". Ask the user which one they mean, then call again with its id:`,
      ...rows,
    ].join("\n"),
    true
  );
}

type InvoiceWithItems = NonNullable<Awaited<ReturnType<typeof findInvoice>>>;

function totalsLines(invoice: InvoiceWithItems, currency: string) {
  const totals = calculateInvoiceTotals(invoice);
  const money = (amount: number) => formatMoney(amount, currency);
  return [
    `Subtotal: ${money(totals.subtotal)}`,
    invoice.tax ? `Tax (${invoice.tax}%): ${money(totals.taxAmount)}` : null,
    invoice.discount ? `Discount (${invoice.discount}%): -${money(totals.discountAmount)}` : null,
    `Total: ${money(totals.total)} (${currency})`,
  ].filter((line): line is string => line !== null);
}

const day = (date: Date) => date.toISOString().slice(0, 10);

/** AI chat invoices made in the last 24 hours, for the daily limit. */
async function aiInvoicesToday(userId: string) {
  return prisma.invoice.count({
    where: {
      userId,
      createdVia: "ai_chat",
      createdAt: { gt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
  });
}

/**
 * Takes one of today's AI invoices, atomically. The count above can't stop
 * two calls at the same moment, and deleting invoices lowers it; this
 * counter (lib/rate-limit.ts) does neither.
 */
async function reserveAiInvoice(userId: string) {
  const rate = await checkRateLimit(`mcp-create:${userId}`, MCP_DAILY_LIMIT, 24 * 60 * 60 * 1000);
  return rate.ok;
}

function limitReached(siteUrl: string) {
  return text(
    `Daily limit reached: this account has made ${MCP_DAILY_LIMIT} invoices from AI chat in the last 24 hours.\n\n` +
      `The user can keep making invoices on the website with no limit: ${siteUrl}/create\n` +
      `AI chat invoices become available again as the 24 hours pass.\n\n` +
      `Tell the user exactly this.`,
    true
  );
}

/** Notes shown after an invoice is made or copied. */
async function afterCreateNotes(ctx: Ctx, usedBefore: number, currencyNote: string) {
  const business = await ensureBusinessSettings(ctx.userId);
  const notes = ["Saved to the user's Invoice Engine account.", currencyNote];
  if (!isBusinessProfileComplete(business)) {
    notes.push(
      `The user's business name is not set, so it is missing from the invoice. They can add their business name, address and tax ID once in Settings and it then appears on every invoice: ${ctx.siteUrl}/settings`
    );
  }
  const left = Math.max(0, MCP_DAILY_LIMIT - usedBefore - 1);
  notes.push(`AI chat invoices left in the next 24 hours: ${left} of ${MCP_DAILY_LIMIT}.`);
  return notes;
}

function createdReply(
  heading: string,
  invoice: InvoiceWithItems,
  currency: string,
  ctx: Ctx,
  notes: string[]
) {
  return text(
    [
      heading,
      ``,
      `Number: ${invoice.invoiceNumber}`,
      `Date: ${day(invoice.invoiceDate)}`,
      ...totalsLines(invoice, currency),
      ``,
      ...linkLines(ctx.siteUrl, invoice),
      ``,
      `Tell the user all of these notes:`,
      ...notes.map((note) => `- ${note}`),
    ].join("\n")
  );
}

// ---------- create_invoice

const isoDay = () => z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const itemSchema = z.object({
  name: z.string().trim().min(1).max(200).describe("What was sold or done, e.g. 'Logo design'"),
  quantity: z.number().positive().max(1_000_000).describe("How many, e.g. 10 (hours) or 1 (flat fee)"),
  unit: z
    .string()
    .trim()
    .max(MAX_UNIT_LENGTH)
    .optional()
    .describe("Optional unit like 'hrs', 'days', 'pcs', 'kg'. Leave out for a flat fee."),
  price: z
    .number()
    .min(0)
    .max(1_000_000_000)
    .describe("Price for ONE unit, exactly the number the user said. Never convert it to another currency unless the user clearly asked for a conversion."),
});

const createSchema = z.object({
  customerName: z.string().trim().min(1).max(200).describe("Who the invoice is for (client or company name)"),
  customerEmail: z.string().trim().email().max(320).optional().describe("Client's email, if the user gave it"),
  items: z.array(itemSchema).min(1).max(100).describe("Line items on the invoice"),
  currency: z
    .string()
    .trim()
    .length(3)
    .optional()
    .describe("ISO 4217 code of the currency the user's prices are in, e.g. '$' = USD, '€' = EUR, '₹' = INR, '£' = GBP. Leave out if the user gave no currency: their account's default currency is used. Never pick a currency to convert into unless the user clearly asked."),
  tax: z.number().min(0).max(100).optional().describe("Tax as a PERCENT of the subtotal, e.g. 18 for 18%. Default 0."),
  discount: z.number().min(0).max(100).optional().describe("Discount as a PERCENT of the subtotal, e.g. 10 for 10%. Default 0."),
  invoiceName: z.string().trim().max(200).optional().describe("Optional title, e.g. 'Website redesign – March'"),
  invoiceNumber: z
    .string()
    .trim()
    .max(50)
    .optional()
    .describe("Optional. Leave out to use the account's next number, e.g. INV-2026-0007."),
  invoiceDate: isoDay().optional().describe("Invoice date as YYYY-MM-DD. Default today."),
  allowDuplicate: z
    .boolean()
    .optional()
    .describe("Leave out. Set true only if the user clearly asked for a second, identical invoice made in the last few minutes."),
  note: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .describe("Optional note: payment terms, due date, bank details, thank-you message"),
});

/**
 * A retried tool call (timeout, dropped connection) would otherwise save the
 * same invoice twice. Finds an identical AI-made invoice from the last few
 * minutes.
 */
async function recentIdenticalInvoice(
  userId: string,
  args: z.infer<typeof createSchema>,
  currency: string
) {
  const since = new Date(Date.now() - 5 * 60 * 1000);
  const candidates = await prisma.invoice.findMany({
    where: {
      userId,
      createdVia: "ai_chat",
      createdAt: { gte: since },
      customerName: args.customerName,
      currency,
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  const key = (items: { name: string; quantity: number; price: number }[]) =>
    items.map((i) => `${i.name}|${i.quantity}|${roundMoney(i.price)}`).join("~");
  const wanted = key(args.items);
  return (
    candidates.find(
      (c) =>
        key(c.items) === wanted &&
        c.tax === (args.tax ?? 0) &&
        c.discount === (args.discount ?? 0) &&
        (!args.invoiceNumber || c.invoiceNumber === args.invoiceNumber)
    ) ?? null
  );
}

async function createInvoiceTool(args: z.infer<typeof createSchema>, ctx: Ctx) {
  const usedToday = await aiInvoicesToday(ctx.userId);
  if (usedToday >= MCP_DAILY_LIMIT) return limitReached(ctx.siteUrl);

  const business = await ensureBusinessSettings(ctx.userId);
  const currency = args.currency ? args.currency.toUpperCase() : business.currency;
  if (!isSupportedCurrency(currency)) {
    return text(
      `"${args.currency}" is not a currency code Invoice Engine knows. Ask the user for a 3-letter ISO code such as USD, EUR, GBP or INR, then try again.`,
      true
    );
  }

  if (!args.allowDuplicate) {
    const existing = await recentIdenticalInvoice(ctx.userId, args, currency);
    if (existing) {
      return createdReply(
        `This invoice was already created a moment ago (${existing.invoiceNumber}), so no duplicate was made.`,
        existing,
        currency,
        ctx,
        [
          "If the user really wants a second identical invoice, ask them to confirm, then call create_invoice again with allowDuplicate: true.",
        ]
      );
    }
  }

  if (!(await reserveAiInvoice(ctx.userId))) return limitReached(ctx.siteUrl);

  const result = await createInvoiceForUser(
    ctx.userId,
    {
      invoiceName: args.invoiceName || `Invoice for ${args.customerName}`,
      invoiceNumber: args.invoiceNumber,
      invoiceDate: args.invoiceDate ?? day(new Date()),
      customerName: args.customerName,
      customerEmail: args.customerEmail,
      tax: args.tax ?? 0,
      discount: args.discount ?? 0,
      note: args.note,
      currency,
      items: args.items.map((item) => ({ ...item, price: roundMoney(item.price) })),
    },
    "ai_chat"
  );
  if (!result.ok) return text(`The invoice was not created: ${result.error}`, true);

  const invoice = await prisma.invoice.findUniqueOrThrow({
    where: { id: result.id },
    include: { items: true },
  });
  const notes = await afterCreateNotes(
    ctx,
    usedToday,
    args.currency
      ? `Amounts are in ${currency}, exactly as given. Invoice Engine does not convert currencies.`
      : `No currency was given, so the account's default currency (${currency}) was used. If the user wants another one, ask which, then make a new invoice.`
  );
  return createdReply(`Invoice created for ${invoice.customerName}.`, invoice, currency, ctx, notes);
}

// ---------- list_invoices

const listSchema = z.object({
  search: z
    .string()
    .trim()
    .max(200)
    .optional()
    .describe("Optional words to match in the invoice name, number or customer name, e.g. 'Acme'"),
  from: isoDay().optional().describe("Optional: only invoices dated on or after this day (YYYY-MM-DD)"),
  to: isoDay().optional().describe("Optional: only invoices dated on or before this day (YYYY-MM-DD)"),
  limit: z.number().int().min(1).max(50).optional().describe("How many to return, newest first. Default 10, max 50."),
});

async function listInvoicesTool(args: z.infer<typeof listSchema>, ctx: Ctx) {
  const search = args.search?.trim();
  const where = {
    userId: ctx.userId,
    ...(search
      ? {
          OR: [
            { invoiceName: { contains: search, mode: "insensitive" as const } },
            { invoiceNumber: { contains: search, mode: "insensitive" as const } },
            { customerName: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(args.from || args.to
      ? {
          invoiceDate: {
            ...(args.from ? { gte: new Date(`${args.from}T00:00:00Z`) } : {}),
            ...(args.to ? { lte: new Date(`${args.to}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
  };
  const [count, invoices, business] = await Promise.all([
    prisma.invoice.count({ where }),
    prisma.invoice.findMany({
      where,
      include: { items: true },
      orderBy: [{ invoiceDate: "desc" }, { createdAt: "desc" }],
      take: args.limit ?? 10,
    }),
    ensureBusinessSettings(ctx.userId),
  ]);

  if (count === 0) {
    return text(
      search || args.from || args.to
        ? "No invoices in the user's account match that search."
        : `The user has no invoices yet. They can make one here in chat with create_invoice, or on the site: ${ctx.siteUrl}/create`
    );
  }

  const lines = invoices.map((invoice) => {
    const currency = invoice.currency || business.currency;
    const { total } = calculateInvoiceTotals(invoice);
    return `- ${invoice.invoiceNumber} · ${invoice.customerName} · ${day(invoice.invoiceDate)} · ${formatMoney(total, currency)} · "${invoice.invoiceName}" · id ${invoice.id} · ${ctx.siteUrl}/invoice/${invoice.id}`;
  });

  return text(
    [
      count > invoices.length
        ? `Showing the newest ${invoices.length} of ${count} matching invoices:`
        : `${count} matching invoice${count === 1 ? "" : "s"}:`,
      ...lines,
      ``,
      `Use get_invoice with a number or id for details and the PDF link.`,
    ].join("\n")
  );
}

// ---------- get_invoice

const invoiceRef = () =>
  z.string().trim().min(1).max(100);

const getSchema = z.object({
  invoice: invoiceRef().describe("The invoice number (e.g. INV-2026-0004) or id from list_invoices"),
});

async function getInvoiceTool(args: z.infer<typeof getSchema>, ctx: Ctx) {
  const invoice = await findInvoice(ctx.userId, args.invoice);
  if (!invoice) {
    const ambiguous = await ambiguousNumber(ctx.userId, args.invoice);
    if (ambiguous) return ambiguous;
    return text(`No invoice "${args.invoice}" in the user's account. Use list_invoices to find it.`, true);
  }
  const business = await ensureBusinessSettings(ctx.userId);
  const currency = invoice.currency || business.currency;
  const money = (amount: number) => formatMoney(amount, currency);

  return text(
    [
      `${invoice.invoiceName} (${invoice.invoiceNumber})`,
      `Customer: ${invoice.customerName}${invoice.customerEmail ? ` <${invoice.customerEmail}>` : ""}`,
      `Date: ${day(invoice.invoiceDate)}`,
      `Made: ${invoice.createdVia === "ai_chat" ? "in AI chat" : "on the website"}`,
      ``,
      `Items:`,
      ...invoice.items.map(
        (item) =>
          `- ${item.name}: ${item.quantity}${item.unit ? ` ${item.unit}` : ""} × ${money(item.price)} = ${money(roundMoney(item.quantity * item.price))}`
      ),
      ``,
      ...totalsLines(invoice, currency),
      invoice.note ? `Note: ${invoice.note}` : null,
      ``,
      ...linkLines(ctx.siteUrl, invoice),
    ]
      .filter((line): line is string => line !== null)
      .join("\n")
  );
}

// ---------- duplicate_invoice

const duplicateSchema = z.object({
  invoice: invoiceRef().describe("The invoice to copy: its number (e.g. INV-2026-0004) or id from list_invoices"),
  invoiceDate: isoDay().optional().describe("Date for the copy as YYYY-MM-DD. Default today."),
  customerName: z.string().trim().min(1).max(200).optional().describe("Optional: bill a different customer on the copy"),
  customerEmail: z.string().trim().email().max(320).optional().describe("Optional: the new customer's email"),
});

async function duplicateInvoiceTool(args: z.infer<typeof duplicateSchema>, ctx: Ctx) {
  const usedToday = await aiInvoicesToday(ctx.userId);
  if (usedToday >= MCP_DAILY_LIMIT) return limitReached(ctx.siteUrl);

  const source = await findInvoice(ctx.userId, args.invoice);
  if (!source) {
    const ambiguous = await ambiguousNumber(ctx.userId, args.invoice);
    if (ambiguous) return ambiguous;
    return text(`No invoice "${args.invoice}" in the user's account. Use list_invoices to find it.`, true);
  }
  const newCustomer = Boolean(args.customerName);

  if (!(await reserveAiInvoice(ctx.userId))) return limitReached(ctx.siteUrl);

  const copy = await prisma.invoice.create({
    data: {
      // A copy for a different customer doesn't keep the old title or note,
      // which often name the previous client or their payment details.
      invoiceName: newCustomer ? `Invoice for ${args.customerName}` : source.invoiceName,
      invoiceNumber: await allocateInvoiceNumber(ctx.userId),
      invoiceDate: new Date(args.invoiceDate ?? day(new Date())),
      customerName: args.customerName ?? source.customerName,
      // A different customer doesn't inherit the old one's contact details.
      customerEmail: args.customerEmail ?? (newCustomer ? null : source.customerEmail),
      customerPhone: newCustomer ? null : source.customerPhone,
      tax: source.tax,
      discount: source.discount,
      note: newCustomer ? null : source.note,
      currency: source.currency,
      createdVia: "ai_chat",
      userId: ctx.userId,
      items: {
        create: source.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          price: item.price,
        })),
      },
    },
    include: { items: true },
  });

  const business = await ensureBusinessSettings(ctx.userId);
  const currency = copy.currency || business.currency;
  const notes = await afterCreateNotes(
    ctx,
    usedToday,
    `Same items, prices and currency (${currency}) as ${source.invoiceNumber}. To change anything, use the "Open in Invoice Engine" link.`
  );
  return createdReply(
    `Copied ${source.invoiceNumber} to a new invoice for ${copy.customerName}.`,
    copy,
    currency,
    ctx,
    notes
  );
}

// ---------- server

function safely<A>(name: string, run: (args: A) => Promise<ReturnType<typeof text>>) {
  return async (args: A) => {
    try {
      return await run(args);
    } catch (error) {
      console.error(`MCP ${name} failed`, error);
      return text("Invoice Engine could not do that right now. Please try again in a minute.", true);
    }
  };
}

function mcpHandlerFor(ctx: Ctx) {
  return createMcpHandler(
    (server) => {
      server.registerTool(
        "create_invoice",
        {
          title: "Create invoice",
          description:
            "Create an invoice in the user's Invoice Engine account and get links to open it, download the PDF and share it with the client. " +
            "Needs the client's name and at least one line item. The user's saved business details are added automatically. " +
            "Use prices and currency exactly as the user gave them; never convert between currencies unless the user clearly asks. " +
            `Limited to ${MCP_DAILY_LIMIT} AI chat invoices per account per 24 hours. Always show the user the links and every note in the result.`,
          inputSchema: createSchema,
          annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
        },
        safely("create_invoice", (args: z.infer<typeof createSchema>) => createInvoiceTool(args, ctx))
      );

      server.registerTool(
        "list_invoices",
        {
          title: "List invoices",
          description:
            "List or search the user's invoices, newest first, with number, customer, date and total. " +
            "Search matches the invoice name, number or customer name. Use from/to dates for questions like 'what did I invoice this month'.",
          inputSchema: listSchema,
          annotations: { readOnlyHint: true, openWorldHint: false },
        },
        safely("list_invoices", (args: z.infer<typeof listSchema>) => listInvoicesTool(args, ctx))
      );

      server.registerTool(
        "get_invoice",
        {
          title: "Get invoice",
          description:
            "Get one of the user's invoices by number or id: customer, items, totals, note, and links to open it, download the PDF and share it.",
          inputSchema: getSchema,
          annotations: { readOnlyHint: true, openWorldHint: false },
        },
        safely("get_invoice", (args: z.infer<typeof getSchema>) => getInvoiceTool(args, ctx))
      );

      server.registerTool(
        "duplicate_invoice",
        {
          title: "Duplicate invoice",
          description:
            "Copy one of the user's invoices into a new invoice with the next number, dated today unless a date is given, optionally for a different customer. " +
            "Good for 'same invoice as last month for Acme'. Counts toward the daily AI chat limit. Always show the user the links and every note in the result.",
          inputSchema: duplicateSchema,
          annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
        },
        safely("duplicate_invoice", (args: z.infer<typeof duplicateSchema>) => duplicateInvoiceTool(args, ctx))
      );
    },
    {
      serverInfo: { name: "invoice-engine", version: "2.0.0" },
      instructions: SERVER_INSTRUCTIONS,
    }
  );
}

/** A 401 with the OAuth challenge, so the AI app knows to sign in again. */
function unauthorized(message: string) {
  const resourceMetadata = `${getSiteUrl()}/.well-known/oauth-protected-resource/api/mcp`;
  return Response.json(
    { jsonrpc: "2.0", error: { code: -32001, message }, id: null },
    {
      status: 401,
      headers: {
        "WWW-Authenticate": `Bearer error="invalid_token", resource_metadata="${resourceMetadata}"`,
        "Access-Control-Expose-Headers": "WWW-Authenticate",
      },
    }
  );
}

/** Every request needs an access token from signing in (mcp() in lib/auth.ts). */
const handler = requireMcpAuth(
  auth,
  async (request, claims) => {
    const userId = typeof claims.sub === "string" ? claims.sub : null;
    const user = userId
      ? await prisma.user.findUnique({ where: { id: userId }, select: { id: true } })
      : null;
    if (!user) {
      return unauthorized("This Invoice Engine account no longer exists.");
    }
    // Access tokens are checked locally, so a disconnected app's token would
    // otherwise keep working until it expires. No consent = disconnected.
    const clientId =
      typeof claims.azp === "string"
        ? claims.azp
        : typeof claims.client_id === "string"
          ? claims.client_id
          : null;
    if (!clientId || !(await hasActiveConsent(user.id, clientId))) {
      return unauthorized(
        "This app was disconnected from Invoice Engine. Connect it again to keep using it."
      );
    }
    return mcpHandlerFor({ userId: user.id, siteUrl: getSiteUrl() })(request);
  },
  { resource: MCP_RESOURCE }
);

export { handler as GET, handler as POST, handler as DELETE };
