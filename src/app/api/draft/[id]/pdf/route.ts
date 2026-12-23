import { NextRequest, NextResponse } from "next/server";
import { renderInvoicePDF } from "@/app/components/InvoicePDF";
import { getGuestDraft, guestDraftDisplay } from "../../../../../../lib/guest-draft";

export const runtime = "nodejs";

/** PDF of an invoice made from an AI chat, while its 24 hours last. */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const record = await getGuestDraft(id);
  if (!record) {
    return new NextResponse(
      "This invoice link has expired (chat invoices last 24 hours) or does not exist. Make a new one in your AI chat or at Invoice Engine.",
      { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } }
    );
  }

  const { invoice, business } = guestDraftDisplay(record.draft);
  const buffer = await renderInvoicePDF(invoice, business);
  const filename = `invoice-${invoice.invoiceNumber.replace(/[^a-zA-Z0-9-_]/g, "-")}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
