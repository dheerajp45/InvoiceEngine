import { Document, Font, renderToBuffer } from "@react-pdf/renderer";
import type {
  BusinessDisplayData,
  InvoiceDisplayData,
} from "@/app/components/InvoiceDocument";
import { normalizePdfTemplate, type PdfTemplate } from "../../../lib/pdf-templates";
import { buildPdfModel } from "./pdf/model";
import { ClassicTemplate } from "./pdf/ClassicTemplate";
import { ModernTemplate } from "./pdf/ModernTemplate";
import { CompactTemplate } from "./pdf/CompactTemplate";

// Pinned to one noto-fonts commit (same files as @main on 2026-12-24), so an
// upstream change can never alter or break invoice PDFs.
const NOTO = "https://cdn.jsdelivr.net/gh/googlefonts/noto-fonts@ffebf8c1ee449e544955a7e813c54f9b73848eac/hinted/ttf/NotoSans";

Font.register({
  family: "NotoSans",
  fonts: [
    {
      src: `${NOTO}/NotoSans-Regular.ttf`,
      fontWeight: "normal",
    },
    {
      src: `${NOTO}/NotoSans-Bold.ttf`,
      fontWeight: "bold",
    },
  ],
});

// Wrap long item names at word boundaries instead of hyphenating them.
Font.registerHyphenationCallback((word) => [word]);

export type InvoicePdfOptions = {
  /** Public share page for this invoice, printed in the footer. */
  shareUrl?: string | null;
  /** Layout chosen in Settings; missing or unknown means Classic. */
  template?: PdfTemplate | string | null;
};

const TEMPLATES = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  compact: CompactTemplate,
} as const;

export function InvoicePDF({
  invoice,
  business,
  shareUrl,
  template,
}: {
  invoice: InvoiceDisplayData;
  business?: BusinessDisplayData | null;
} & InvoicePdfOptions) {
  const model = buildPdfModel(invoice, business, shareUrl);
  const Template = TEMPLATES[normalizePdfTemplate(template)];
  return (
    <Document
      title={`Invoice ${invoice.invoiceNumber}`}
      author={model.business.name ?? undefined}
      creator="Invoice Engine"
      producer="Invoice Engine"
    >
      <Template m={model} />
    </Document>
  );
}

export async function renderInvoicePDF(
  invoice: InvoiceDisplayData,
  business?: BusinessDisplayData | null,
  options: InvoicePdfOptions = {}
) {
  return renderToBuffer(
    <InvoicePDF
      invoice={invoice}
      business={business}
      shareUrl={options.shareUrl}
      template={options.template}
    />
  );
}
