import { Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { pageLabel, type PdfModel } from "./model";

// Black on white only: prints cleanly on any office printer.
const INK = "#000000";
const MUTED = "#404040";
const SUBTLE = "#666666";
const RULE = "#d4d4d4";

const X = 36;
const TOP = 52;

const s = StyleSheet.create({
  page: {
    paddingTop: TOP,
    paddingBottom: 56,
    paddingHorizontal: X,
    fontSize: 8.5,
    fontFamily: "NotoSans",
    color: INK,
  },
  running: { position: "absolute", top: 20, left: X, right: X },
  runningLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7.5,
    color: SUBTLE,
    marginBottom: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingBottom: 8,
    borderBottomWidth: 1.5,
    borderBottomColor: INK,
    gap: 20,
  },
  businessName: { fontSize: 14, fontWeight: "bold", lineHeight: 1.2 },
  docLabel: { fontSize: 14, fontWeight: "bold", letterSpacing: 2, textAlign: "right" },
  muted: { color: MUTED, fontSize: 8.5, lineHeight: 1.4 },
  infoRow: {
    flexDirection: "row",
    paddingVertical: 10,
    borderBottomWidth: 0.75,
    borderBottomColor: RULE,
    marginBottom: 12,
    gap: 16,
  },
  infoCol: { flex: 1 },
  label: {
    fontSize: 6.5,
    fontWeight: "bold",
    letterSpacing: 1,
    textTransform: "uppercase",
    color: SUBTLE,
    marginBottom: 2,
  },
  strong: { fontWeight: "bold" },
  th: {
    flexDirection: "row",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: INK,
  },
  thText: { fontSize: 7, fontWeight: "bold", textTransform: "uppercase", letterSpacing: 0.6 },
  tr: {
    flexDirection: "row",
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: RULE,
  },
  colItem: { flex: 3.4, paddingRight: 8, fontSize: 8.5, lineHeight: 1.35 },
  colQty: { flex: 0.7, textAlign: "right" },
  colUnit: { flex: 0.8, textAlign: "right", paddingLeft: 4 },
  colPrice: { flex: 1.2, textAlign: "right" },
  colTotal: { flex: 1.2, textAlign: "right" },
  totals: { marginTop: 10, marginLeft: "auto", width: 200 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
    color: MUTED,
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
    paddingVertical: 5,
    borderTopWidth: 1.5,
    borderTopColor: INK,
    borderBottomWidth: 1.5,
    borderBottomColor: INK,
    fontSize: 10.5,
    fontWeight: "bold",
  },
  note: { marginTop: 18 },
  footer: {
    position: "absolute",
    bottom: 26,
    left: X,
    right: X,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7,
    color: SUBTLE,
  },
  link: { color: INK, textDecoration: "none" },
});

/** Repeats at the top of every page the table runs onto (fixed, in flow). */
function TableHeader() {
  return (
    <View style={s.th} fixed>
      <Text style={[s.colItem, s.thText]}>Description</Text>
      <Text style={[s.thText, s.colQty]}>Qty</Text>
      <Text style={[s.thText, s.colUnit]}>Unit</Text>
      <Text style={[s.thText, s.colPrice]}>Price</Text>
      <Text style={[s.thText, s.colTotal]}>Amount</Text>
    </View>
  );
}

export function CompactTemplate({ m }: { m: PdfModel }) {
  return (
    <Page size="A4" style={s.page}>
      {/* From page 2 on: who and which invoice. */}
      <View style={[s.running, s.runningLine]} fixed>
        <Text render={({ pageNumber }) => (pageNumber > 1 ? m.title : "")} />
        <Text
          render={({ pageNumber }) =>
            pageNumber > 1 ? `Invoice ${m.invoiceNumber} (continued)` : ""
          }
        />
      </View>

      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Text style={s.businessName}>{m.title}</Text>
          {m.business.address ? <Text style={s.muted}>{m.business.address}</Text> : null}
          {m.business.taxInfo ? <Text style={s.muted}>{m.business.taxInfo}</Text> : null}
        </View>
        <Text style={s.docLabel}>INVOICE</Text>
      </View>

      <View style={s.infoRow}>
        <View style={[s.infoCol, { flex: 2 }]}>
          <Text style={s.label}>Bill to</Text>
          <Text style={s.strong}>{m.customer.name}</Text>
          {m.customer.email ? <Text style={s.muted}>{m.customer.email}</Text> : null}
          {m.customer.phone ? <Text style={s.muted}>{m.customer.phone}</Text> : null}
        </View>
        <View style={s.infoCol}>
          <Text style={s.label}>Invoice no.</Text>
          <Text style={s.strong}>{m.invoiceNumber}</Text>
        </View>
        <View style={s.infoCol}>
          <Text style={s.label}>Date</Text>
          <Text style={s.strong}>{m.date}</Text>
        </View>
        <View style={s.infoCol}>
          <Text style={s.label}>Amount due</Text>
          <Text style={s.strong}>{m.total}</Text>
        </View>
      </View>

      {m.invoiceTitle && m.business.name ? (
        <Text style={{ marginBottom: 8 }}>
          <Text style={s.strong}>For: </Text>
          {m.invoiceTitle}
        </Text>
      ) : null}

      <TableHeader />
      {m.rows.map((row, i) => (
        <View key={i} style={s.tr} wrap={false}>
          <Text style={s.colItem}>{row.name}</Text>
          <Text style={s.colQty}>{row.quantity}</Text>
          <Text style={s.colUnit}>{row.unit}</Text>
          <Text style={s.colPrice}>{row.price}</Text>
          <Text style={s.colTotal}>{row.total}</Text>
        </View>
      ))}

      <View style={s.totals} wrap={false}>
        {m.showSubtotal ? (
          <View style={s.totalRow}>
            <Text>Subtotal</Text>
            <Text>{m.subtotal}</Text>
          </View>
        ) : null}
        {m.tax ? (
          <View style={s.totalRow}>
            <Text>Tax ({m.tax.rate}%)</Text>
            <Text>{m.tax.amount}</Text>
          </View>
        ) : null}
        {m.discount ? (
          <View style={s.totalRow}>
            <Text>Discount ({m.discount.rate}%)</Text>
            <Text>-{m.discount.amount}</Text>
          </View>
        ) : null}
        <View style={s.grandTotal}>
          <Text>Total ({m.currency})</Text>
          <Text>{m.total}</Text>
        </View>
      </View>

      {m.note ? (
        <View style={s.note} wrap={false}>
          <Text style={s.label}>Notes</Text>
          <Text style={s.muted}>{m.note}</Text>
        </View>
      ) : null}

      <View style={s.footer} fixed>
        {m.shareUrl ? (
          <Link src={m.shareUrl} style={s.link}>
            {m.shareUrl}
          </Link>
        ) : (
          <Text>Invoice {m.invoiceNumber}</Text>
        )}
        <Text render={pageLabel} />
      </View>
    </Page>
  );
}
