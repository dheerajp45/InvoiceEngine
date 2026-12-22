import { renderInvoicePDF } from "@/app/components/InvoicePDF";
import { ensureBusinessSettings } from "../../../../../../lib/business";
import { prisma } from "../../../../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ publicId : string }> }
) {


  const { publicId  } = await params;

  const invoice = await prisma.invoice.findFirst({
    where: { publicId  },
    include: { items: true },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const business = await ensureBusinessSettings(invoice.userId);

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
    business
  );

  const filename = `invoice-${invoice.invoiceNumber.replace(/[^a-zA-Z0-9-_]/g, "-")}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
