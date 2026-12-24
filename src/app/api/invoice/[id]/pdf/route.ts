import { renderInvoicePDF } from "@/app/components/InvoicePDF";
import { auth } from "../../../../../../lib/auth";
import { ensureBusinessSettings } from "../../../../../../lib/business";
import { prisma } from "../../../../../../lib/prisma";
import { shareUrlFor } from "../../../../../../lib/share-url";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const invoice = await prisma.invoice.findFirst({
    where: { id, userId: session.user.id },
    include: { items: { orderBy: { id: "asc" } } },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const business = await ensureBusinessSettings(session.user.id);

  const buffer = await renderInvoicePDF(
    {
      invoiceName: invoice.invoiceName,
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate.toISOString(),
      customerName: invoice.customerName,
      customerEmail: invoice.customerEmail,
      customerPhone: invoice.customerPhone,
      tax: invoice.tax,
      discount: invoice.discount,
      note: invoice.note,
      currency: invoice.currency,
      items: invoice.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        price: item.price,
      })),
    },
    business,
    { shareUrl: shareUrlFor(invoice.publicId), template: business.pdfTemplate }
  );

  const filename = `invoice-${invoice.invoiceNumber.replace(/[^a-zA-Z0-9-_]/g, "-")}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
