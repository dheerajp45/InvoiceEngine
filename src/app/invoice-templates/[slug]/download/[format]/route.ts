import { renderInvoicePDF } from "@/app/components/InvoicePDF";
import { getInvoiceTemplate } from "../../../../../../lib/invoice-templates";
import { buildTemplateXlsx } from "../../../../../../lib/invoice-xlsx";

export const runtime = "nodejs";

/** The template files: a filled-in sample PDF and an editable workbook. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; format: string }> }
) {
  const { slug, format } = await params;
  const template = getInvoiceTemplate(slug);
  if (!template || (format !== "pdf" && format !== "xlsx")) {
    return new Response("Not found", { status: 404 });
  }

  const file =
    format === "pdf"
      ? new Uint8Array(
          await renderInvoicePDF(template.sample.invoice, template.sample.business)
        )
      : buildTemplateXlsx(template);

  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type":
        format === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${slug}-invoice-template.${format}"`,
      // Same file for everyone, so the CDN can keep it. The page is what should
      // rank, not the file.
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}
