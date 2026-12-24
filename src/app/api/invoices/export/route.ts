import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { zipSync } from "fflate";
import { renderInvoicePDF } from "@/app/components/InvoicePDF";
import { auth } from "../../../../../lib/auth";
import { ensureBusinessSettings } from "../../../../../lib/business";
import { prisma } from "../../../../../lib/prisma";
import { shareUrlFor } from "../../../../../lib/share-url";
import { checkRateLimit } from "../../../../../lib/rate-limit";

export const runtime = "nodejs";
// Large accounts take a while: each PDF is rendered on the server.
export const maxDuration = 300;

/** PDFs rendered at once. Overlaps font loading and I/O without starving the CPU. */
const BATCH = 4;

function safeName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

/** Every invoice in the account as PDFs in one zip, e.g. before deleting it. */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rate = await checkRateLimit(`export:${session.user.id}`, 5, 60 * 60 * 1000);
  if (!rate.ok) {
    return NextResponse.json(
      { error: `Too many downloads. Try again in ${rate.retryAfterSec} seconds.` },
      { status: 429 }
    );
  }

  const [invoices, business] = await Promise.all([
    prisma.invoice.findMany({
      where: { userId: session.user.id },
      include: { items: { orderBy: { id: "asc" } } },
      orderBy: { invoiceDate: "asc" },
    }),
    ensureBusinessSettings(session.user.id),
  ]);

  const render = (invoice: (typeof invoices)[number]) =>
    renderInvoicePDF(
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

  const files: Record<string, Uint8Array> = {};
  for (let start = 0; start < invoices.length; start += BATCH) {
    const batch = invoices.slice(start, start + BATCH);
    const pdfs = await Promise.all(batch.map(render));
    batch.forEach((invoice, i) => {
      const base =
        [safeName(invoice.invoiceNumber), safeName(invoice.customerName)]
          .filter(Boolean)
          .join("_") || "invoice";
      let name = `${base}.pdf`;
      for (let n = 2; files[name]; n++) name = `${base}-${n}.pdf`;
      // PDFs are already compressed; store them as they are.
      files[name] = new Uint8Array(pdfs[i]);
    });
  }

  const zip = zipSync(files, { level: 0 });
  const date = new Date().toISOString().slice(0, 10);

  return new NextResponse(new Uint8Array(zip), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="invoices-${date}.zip"`,
      "Cache-Control": "no-store",
    },
  });
}
