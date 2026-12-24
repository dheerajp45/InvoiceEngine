import {
  Document,
  Font,
  Page,
  renderToBuffer,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import {
  formatDisplayDate,
  formatPdfCurrency,
  resolveInvoiceCurrency,
  hasBusinessDetails,
  type BusinessDisplayData,
  type InvoiceDisplayData,
} from "@/app/components/InvoiceDocument";
import {
  calculateInvoiceTotals,
  calculateLineTotal,
  formatQuantity,
} from "../../../lib/invoice";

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

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "NotoSans",
    color: "#111827",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  label: {
    fontSize: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#6b7280",
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
  },
  meta: {
    textAlign: "right",
    color: "#4b5563",
    lineHeight: 1.5,
  },
  metaBold: {
    color: "#111827",
    fontWeight: "bold",
  },
  section: {
    marginBottom: 24,
  },
  parties: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    gap: 24,
  },
  party: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#6b7280",
    marginBottom: 6,
  },
  customerName: {
    fontSize: 11,
    fontWeight: "bold",
    marginBottom: 2,
  },
  muted: {
    color: "#4b5563",
    lineHeight: 1.5,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 6,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    paddingVertical: 8,
  },
  colItem: { flex: 3 },
  colQty: { flex: 0.8, textAlign: "right" },
  colUnit: { flex: 0.7, textAlign: "right" },
  colPrice: { flex: 1.1, textAlign: "right" },
  colTotal: { flex: 1.1, textAlign: "right" },
  th: {
    fontSize: 8,
    textTransform: "uppercase",
    color: "#6b7280",
  },
  totals: {
    marginTop: 16,
    marginLeft: "auto",
    width: 180,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    color: "#4b5563",
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    fontSize: 12,
    fontWeight: "bold",
  },
  note: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
});

export function InvoicePDF({
  invoice,
  business,
}: {
  invoice: InvoiceDisplayData;
  business?: BusinessDisplayData | null;
}) {
  const currency = resolveInvoiceCurrency(invoice, business);
  const { subtotal, taxAmount: taxAmt, discountAmount: discountAmt, total } =
    calculateInvoiceTotals({ ...invoice, currency });
  const numberLocale = business?.numberLocale;
  const showBusiness = hasBusinessDetails(business);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.label}>Invoice</Text>
            <Text style={styles.title}>
              {invoice.invoiceName || "Untitled invoice"}
            </Text>
          </View>
          <View style={styles.meta}>
            <Text>
              <Text style={styles.metaBold}>Number: </Text>
              {invoice.invoiceNumber}
            </Text>
            <Text>
              <Text style={styles.metaBold}>Date: </Text>
              {formatDisplayDate(invoice.invoiceDate)}
            </Text>
          </View>
        </View>

        <View style={styles.parties}>
          {showBusiness ? (
            <View style={styles.party}>
              <Text style={styles.sectionTitle}>From</Text>
              {business?.businessName ? (
                <Text style={styles.customerName}>{business.businessName}</Text>
              ) : null}
              {business?.address ? (
                <Text style={styles.muted}>{business.address}</Text>
              ) : null}
              {business?.taxInfo ? (
                <Text style={styles.muted}>{business.taxInfo}</Text>
              ) : null}
            </View>
          ) : null}
          <View style={styles.party}>
            <Text style={styles.sectionTitle}>Bill to</Text>
            <Text style={styles.customerName}>{invoice.customerName}</Text>
            {invoice.customerEmail ? (
              <Text style={styles.muted}>{invoice.customerEmail}</Text>
            ) : null}
            {invoice.customerPhone ? (
              <Text style={styles.muted}>{invoice.customerPhone}</Text>
            ) : null}
          </View>
        </View>

        <View>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, styles.colItem]}>Item</Text>
            <Text style={[styles.th, styles.colQty]}>Qty</Text>
            <Text style={[styles.th, styles.colUnit]}>Unit</Text>
            <Text style={[styles.th, styles.colPrice]}>Price</Text>
            <Text style={[styles.th, styles.colTotal]}>Total</Text>
          </View>
          {invoice.items.map((item, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.colItem}>{item.name || "—"}</Text>
              <Text style={styles.colQty}>{formatQuantity(item.quantity)}</Text>
              <Text style={styles.colUnit}>{item.unit ?? ""}</Text>
              <Text style={styles.colPrice}>
                {formatPdfCurrency(item.price, currency, numberLocale)}
              </Text>
              <Text style={styles.colTotal}>
                {formatPdfCurrency(calculateLineTotal(item, currency), currency, numberLocale)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text>Subtotal</Text>
            <Text>{formatPdfCurrency(subtotal, currency, numberLocale)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Tax ({invoice.tax}%)</Text>
            <Text>{formatPdfCurrency(taxAmt, currency, numberLocale)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Discount ({invoice.discount}%)</Text>
            <Text>-{formatPdfCurrency(discountAmt, currency, numberLocale)}</Text>
          </View>
          <View style={styles.grandTotal}>
            <Text>Total</Text>
            <Text>{formatPdfCurrency(total, currency, numberLocale)}</Text>
          </View>
        </View>

        {invoice.note ? (
          <View style={styles.note}>
            <Text style={styles.sectionTitle}>Note</Text>
            <Text style={styles.muted}>{invoice.note}</Text>
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

export async function renderInvoicePDF(
  invoice: InvoiceDisplayData,
  business?: BusinessDisplayData | null
) {
  return renderToBuffer(<InvoicePDF invoice={invoice} business={business} />);
}
