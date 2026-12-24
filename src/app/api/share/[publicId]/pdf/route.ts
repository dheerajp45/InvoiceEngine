import { renderInvoicePDF } from "@/app/components/InvoicePDF";
import { getBusinessSettingsOrDefault } from "../../../../../../lib/business";
import { prisma } from "../../../../../../lib/prisma";
import { shareUrlFor } from "../../../../../../lib/share-url";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ publicId : string }> }
) {


  const { publicId  } = await params;

  const invoice = await prisma.invoice.findFirst({
    where: { publicId  },
    include: { items: { orderBy: { id: "asc" } } },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const business = await getBusinessSettingsOrDefault(invoice.userId);

  // Rendering a PDF is slow, so a repeat download of an unchanged invoice
  // gets a 304 instead of a fresh render. Editing the invoice or the business
  // details changes the tag.
  const etag = `"${invoice.id}-${invoice.updatedAt.getTime()}-${business.updatedAt.getTime()}"`;
  const cacheHeaders = {
    ETag: etag,
    "Cache-Control": "public, max-age=0, must-revalidate",
  };
  if (request.headers.get("if-none-match") === etag) {
    return new NextResponse(null, { status: 304, headers: cacheHeaders });
  }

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
      ...cacheHeaders,
    },
  });
}
