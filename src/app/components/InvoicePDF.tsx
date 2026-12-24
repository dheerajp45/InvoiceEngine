import {
  Document,
  Font,
  Link,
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

// Colours match the site theme (globals.css): brand teal on white, gray text.
const BRAND = "#0f766e";
const BRAND_DEEP = "#134e4a";
const BRAND_SOFT = "#f0fdfa";
const BRAND_LINE = "#ccfbf1";
const INK = "#111827";
const MUTED = "#4b5563";
const SUBTLE = "#6b7280";
const RULE = "#e5e7eb";

const styles = StyleSheet.create({
  page: {
    paddingTop: 0,
    paddingBottom: 64,
    paddingHorizontal: 44,
    fontSize: 10,
    fontFamily: "NotoSans",
    color: INK,
  },
  band: {
    height: 6,
    backgroundColor: BRAND,
    marginHorizontal: -44,
    marginBottom: 32,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 28,
    gap: 24,
  },
  businessName: {
    fontSize: 16,
    fontWeight: "bold",
    color: INK,
  },
  invoiceTitle: {
    fontSize: 11,
    color: MUTED,
    marginTop: 4,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  docLabel: {
    fontSize: 20,
    fontWeight: "bold",
    color: BRAND,
    letterSpacing: 2,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 2,
  },
  metaKey: {
    color: SUBTLE,
    width: 60,
    textAlign: "right",
    marginRight: 8,
  },
  metaValue: {
    color: INK,
    fontWeight: "bold",
    textAlign: "right",
  },
  parties: {
    flexDirection: "row",
    marginBottom: 28,
    gap: 16,
  },
  party: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: RULE,
    borderRadius: 6,
  },
  sectionLabel: {
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    color: BRAND,
    marginBottom: 6,
  },
  partyName: {
    fontSize: 11,
    fontWeight: "bold",
    marginBottom: 2,
  },
  muted: {
    color: MUTED,
    lineHeight: 1.5,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: BRAND_SOFT,
    borderBottomWidth: 1,
    borderBottomColor: BRAND_LINE,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  colItem: { flex: 3, paddingRight: 8 },
  colQty: { flex: 0.8, textAlign: "right" },
  colUnit: { flex: 0.8, textAlign: "right" },
  colPrice: { flex: 1.2, textAlign: "right" },
  colTotal: { flex: 1.2, textAlign: "right" },
  th: {
    fontSize: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: BRAND_DEEP,
  },
  totals: {
    marginTop: 18,
    marginLeft: "auto",
    width: 220,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    marginBottom: 5,
    color: MUTED,
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingVertical: 9,
    paddingHorizontal: 10,
    backgroundColor: BRAND,
    borderRadius: 4,
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  note: {
    marginTop: 28,
    padding: 12,
    backgroundColor: "#f9fafb",
    borderRadius: 6,
  },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 44,
    right: 44,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: RULE,
    fontSize: 8,
    color: SUBTLE,
  },
  footerLink: {
    color: BRAND,
    textDecoration: "none",
  },
});

export type InvoicePdfOptions = {
  /** Public share page for this invoice, printed in the footer. */
  shareUrl?: string | null;
};

export function InvoicePDF({
  invoice,
  business,
  shareUrl,
}: {
  invoice: InvoiceDisplayData;
  business?: BusinessDisplayData | null;
} & InvoicePdfOptions) {
  const currency = resolveInvoiceCurrency(invoice, business);
  const { subtotal, taxAmount: taxAmt, discountAmount: discountAmt, total } =
    calculateInvoiceTotals({ ...invoice, currency });
  const numberLocale = business?.numberLocale;
  const showBusiness = hasBusinessDetails(business);
  const money = (amount: number) =>
    formatPdfCurrency(amount, currency, numberLocale);
  const showAdjustments = Boolean(invoice.tax) || Boolean(invoice.discount);

  return (
    <Document title={`Invoice ${invoice.invoiceNumber}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.band} fixed />

        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.businessName}>
              {business?.businessName || invoice.invoiceName || "Invoice"}
            </Text>
            {business?.businessName && invoice.invoiceName ? (
              <Text style={styles.invoiceTitle}>{invoice.invoiceName}</Text>
            ) : null}
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.docLabel}>INVOICE</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>Number</Text>
              <Text style={styles.metaValue}>{invoice.invoiceNumber}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaKey}>Date</Text>
              <Text style={styles.metaValue}>
                {formatDisplayDate(invoice.invoiceDate)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.parties}>
          {showBusiness ? (
            <View style={styles.party}>
              <Text style={styles.sectionLabel}>From</Text>
              {business?.businessName ? (
                <Text style={styles.partyName}>{business.businessName}</Text>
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
            <Text style={styles.sectionLabel}>Bill to</Text>
            <Text style={styles.partyName}>{invoice.customerName}</Text>
            {invoice.customerEmail ? (
              <Text style={styles.muted}>{invoice.customerEmail}</Text>
            ) : null}
            {invoice.customerPhone ? (
              <Text style={styles.muted}>{invoice.customerPhone}</Text>
            ) : null}
          </View>
        </View>

        <View>
          <View style={styles.tableHeader} fixed>
            <Text style={[styles.th, styles.colItem]}>Item</Text>
            <Text style={[styles.th, styles.colQty]}>Qty</Text>
            <Text style={[styles.th, styles.colUnit]}>Unit</Text>
            <Text style={[styles.th, styles.colPrice]}>Price</Text>
            <Text style={[styles.th, styles.colTotal]}>Total</Text>
          </View>
          {invoice.items.map((item, index) => (
            <View key={index} style={styles.tableRow} wrap={false}>
              <Text style={styles.colItem}>{item.name || "—"}</Text>
              <Text style={styles.colQty}>{formatQuantity(item.quantity)}</Text>
              <Text style={styles.colUnit}>{item.unit ?? ""}</Text>
              <Text style={styles.colPrice}>{money(item.price)}</Text>
              <Text style={styles.colTotal}>
                {money(calculateLineTotal(item, currency))}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.totals} wrap={false}>
          {showAdjustments ? (
            <View style={styles.totalRow}>
              <Text>Subtotal</Text>
              <Text>{money(subtotal)}</Text>
            </View>
          ) : null}
          {invoice.tax ? (
            <View style={styles.totalRow}>
              <Text>Tax ({invoice.tax}%)</Text>
              <Text>{money(taxAmt)}</Text>
            </View>
          ) : null}
          {invoice.discount ? (
            <View style={styles.totalRow}>
              <Text>Discount ({invoice.discount}%)</Text>
              <Text>-{money(discountAmt)}</Text>
            </View>
          ) : null}
          <View style={styles.grandTotal}>
            <Text>Total</Text>
            <Text>{money(total)}</Text>
          </View>
        </View>

        {invoice.note ? (
          <View style={styles.note} wrap={false}>
            <Text style={styles.sectionLabel}>Note</Text>
            <Text style={styles.muted}>{invoice.note}</Text>
          </View>
        ) : null}

        <View style={styles.footer} fixed>
          {shareUrl ? (
            <Text>
              View online:{" "}
              <Link src={shareUrl} style={styles.footerLink}>
                {shareUrl}
              </Link>
            </Text>
          ) : (
            <Text> </Text>
          )}
          <Text>Made with Invoice Engine</Text>
        </View>
      </Page>
    </Document>
  );
}

export async function renderInvoicePDF(
  invoice: InvoiceDisplayData,
  business?: BusinessDisplayData | null,
  options: InvoicePdfOptions = {}
) {
  return renderToBuffer(
    <InvoicePDF invoice={invoice} business={business} shareUrl={options.shareUrl} />
  );
}
