import { strToU8, zipSync } from "fflate";
import { calculateInvoiceTotals, calculateLineTotal } from "./invoice";
import type { InvoiceTemplate } from "./invoice-templates";

/** Empty rows left under the sample items, already wired into the totals. */
const SPARE_ROWS = 8;

const STYLE = { plain: 0, bold: 1, title: 2, head: 3, money: 4, moneyBold: 5, percent: 6, wrap: 7 };

function escapeXml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function text(ref: string, value: string, style = STYLE.plain) {
  return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
}

function number(ref: string, value: number, style = STYLE.plain) {
  return `<c r="${ref}" s="${style}"><v>${value}</v></c>`;
}

/** The saved value is what previewers show; Excel recalculates it when opened. */
function formula(ref: string, expression: string, value: number | "", style: number) {
  return value === ""
    ? `<c r="${ref}" s="${style}" t="str"><f>${escapeXml(expression)}</f><v></v></c>`
    : `<c r="${ref}" s="${style}"><f>${escapeXml(expression)}</f><v>${value}</v></c>`;
}

const HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PACKAGE = "http://schemas.openxmlformats.org/package/2006";

/** A one-sheet workbook with working formulas and the same sums as the app. */
export function buildTemplateXlsx({ sample }: InvoiceTemplate): Uint8Array {
  const { business, invoice } = sample;
  const totals = calculateInvoiceTotals(invoice);
  const rows: string[] = [];
  const row = (n: number, ...cells: string[]) =>
    rows.push(`<row r="${n}">${cells.join("")}</row>`);

  row(1, text("A1", "INVOICE", STYLE.title));
  row(2, text("A2", invoice.invoiceName));
  row(4, text("A4", "From", STYLE.bold), text("D4", "Invoice number", STYLE.bold), text("E4", invoice.invoiceNumber));
  row(5, text("A5", business.businessName ?? ""), text("D5", "Invoice date", STYLE.bold), text("E5", invoice.invoiceDate));
  row(6, text("A6", business.address ?? ""), text("D6", "Currency", STYLE.bold), text("E6", invoice.currency ?? "USD"));
  row(7, text("A7", business.taxInfo ?? "Tax ID (if you have one)"));
  row(9, text("A9", "Bill to", STYLE.bold));
  row(10, text("A10", invoice.customerName));
  row(11, text("A11", invoice.customerEmail ?? ""));
  row(
    13,
    ...["Description", "Quantity", "Unit", "Price per unit", "Amount"].map((label, i) =>
      text(`${"ABCDE"[i]}13`, label, STYLE.head)
    )
  );

  const first = 14;
  const last = first + invoice.items.length + SPARE_ROWS - 1;
  for (let n = first; n <= last; n += 1) {
    const item = invoice.items[n - first];
    const amount = `IF(B${n}="","",ROUND(B${n}*D${n},2))`;
    row(
      n,
      ...(item
        ? [
            text(`A${n}`, item.name, STYLE.wrap),
            number(`B${n}`, item.quantity),
            text(`C${n}`, item.unit),
            number(`D${n}`, item.price, STYLE.money),
          ]
        : []),
      formula(`E${n}`, amount, item ? calculateLineTotal(item) : "", STYLE.money)
    );
  }

  const s = last + 2;
  row(s, text(`D${s}`, "Subtotal"), formula(`E${s}`, `SUM(E${first}:E${last})`, totals.subtotal, STYLE.money));
  row(
    s + 1,
    text(`C${s + 1}`, "Tax"),
    number(`D${s + 1}`, invoice.tax / 100, STYLE.percent),
    formula(`E${s + 1}`, `ROUND(E${s}*D${s + 1},2)`, totals.taxAmount, STYLE.money)
  );
  row(
    s + 2,
    text(`C${s + 2}`, "Discount"),
    number(`D${s + 2}`, invoice.discount / 100, STYLE.percent),
    formula(`E${s + 2}`, `-ROUND(E${s}*D${s + 2},2)`, -totals.discountAmount || 0, STYLE.money)
  );
  row(
    s + 3,
    text(`D${s + 3}`, "Total due", STYLE.bold),
    formula(`E${s + 3}`, `SUM(E${s}:E${s + 2})`, totals.total, STYLE.moneyBold)
  );
  row(s + 5, text(`A${s + 5}`, "Notes and payment terms", STYLE.bold));
  invoice.note.split("\n").forEach((line, i) => row(s + 6 + i, text(`A${s + 6 + i}`, line)));

  const sheet = `${HEADER}<worksheet xmlns="${MAIN}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><cols><col min="1" max="1" width="48" customWidth="1"/><col min="2" max="3" width="11" customWidth="1"/><col min="4" max="5" width="18" customWidth="1"/></cols><sheetData>${rows.join("")}</sheetData><pageSetup orientation="portrait" fitToWidth="1" fitToHeight="1"/></worksheet>`;

  const styles = `${HEADER}<styleSheet xmlns="${MAIN}"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="20"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE6F4F1"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="8"><xf xfId="0"/><xf xfId="0" fontId="1" applyFont="1"/><xf xfId="0" fontId="2" applyFont="1"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="4" applyNumberFormat="1"/><xf xfId="0" numFmtId="4" fontId="1" applyNumberFormat="1" applyFont="1"/><xf xfId="0" numFmtId="10" applyNumberFormat="1"/><xf xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

  return zipSync({
    "[Content_Types].xml": strToU8(
      `${HEADER}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`
    ),
    "_rels/.rels": strToU8(
      `${HEADER}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`
    ),
    "xl/workbook.xml": strToU8(
      `${HEADER}<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets><sheet name="Invoice" sheetId="1" r:id="rId1"/></sheets><calcPr fullCalcOnLoad="1"/></workbook>`
    ),
    "xl/_rels/workbook.xml.rels": strToU8(
      `${HEADER}<Relationships xmlns="${PACKAGE}/relationships"><Relationship Id="rId1" Type="${REL}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${REL}/styles" Target="styles.xml"/></Relationships>`
    ),
    "xl/styles.xml": strToU8(styles),
    "xl/worksheets/sheet1.xml": strToU8(sheet),
  });
}
