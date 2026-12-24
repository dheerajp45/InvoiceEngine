import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { renderInvoicePDF } from "@/app/components/InvoicePDF";
import { auth } from "../../../../lib/auth";
import { ensureBusinessSettings } from "../../../../lib/business";
import { normalizePdfTemplate } from "../../../../lib/pdf-templates";

export const runtime = "nodejs";

/**
 * A sample invoice in one of the PDF styles, using the signed-in user's own
 * business details, so Settings can show what a style looks like.
 */
export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const business = await ensureBusinessSettings(session.user.id);
  const template = normalizePdfTemplate(
    request.nextUrl.searchParams.get("template") ?? business.pdfTemplate
  );

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const buffer = await renderInvoicePDF(
    {
      invoiceName: "Website refresh",
      invoiceNumber: "SAMPLE-0001",
      invoiceDate: today.toISOString(),
      customerName: "Sample Client Ltd",
      customerEmail: "accounts@client.example",
      customerPhone: null,
      tax: 10,
      discount: 0,
      note: "This is a sample. Your real invoices use your own items, client and notes.",
      currency: business.currency,
      items: [
        { name: "Design and planning", quantity: 6, unit: "hrs", price: 60 },
        { name: "Build and testing", quantity: 14, unit: "hrs", price: 55 },
        { name: "Hosting setup", quantity: 1, unit: "item", price: 120 },
      ],
    },
    business,
    { template }
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="sample-${template}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
