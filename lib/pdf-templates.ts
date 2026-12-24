/**
 * Invoice PDF layouts a business can pick in Settings. Kept free of
 * @react-pdf imports so the settings page can use it without the PDF engine.
 */
export const PDF_TEMPLATES = ["classic", "modern", "compact"] as const;

export type PdfTemplate = (typeof PDF_TEMPLATES)[number];

export const DEFAULT_PDF_TEMPLATE: PdfTemplate = "classic";

export const PDF_TEMPLATE_INFO: Record<
  PdfTemplate,
  { label: string; description: string }
> = {
  classic: {
    label: "Classic",
    description: "Clean layout with teal accents. Works for most businesses.",
  },
  modern: {
    label: "Modern",
    description: "Bold teal header and a large amount due. Stands out.",
  },
  compact: {
    label: "Compact",
    description: "Black and white, dense, saves ink when printed.",
  },
};

export function isPdfTemplate(value: unknown): value is PdfTemplate {
  return (
    typeof value === "string" &&
    (PDF_TEMPLATES as readonly string[]).includes(value)
  );
}

/** Unknown or missing values fall back to Classic. */
export function normalizePdfTemplate(value?: string | null): PdfTemplate {
  return isPdfTemplate(value) ? value : DEFAULT_PDF_TEMPLATE;
}
