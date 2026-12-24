import { Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { pageLabel, type PdfModel } from "./model";

// Site theme (globals.css): brand teal on white, gray text.
const BRAND = "#0f766e";
const BRAND_DEEP = "#134e4a";
const BRAND_SOFT = "#f0fdfa";
const BRAND_LINE = "#ccfbf1";
const INK = "#111827";
const MUTED = "#4b5563";
const SUBTLE = "#6b7280";
const RULE = "#e5e7eb";
const ZEBRA = "#f9fafb";

const X = 44;
const TOP = 60;

const s = StyleSheet.create({
  page: {
    paddingTop: TOP,
    paddingBottom: 70,
    paddingHorizontal: X,
    fontSize: 9.5,
    fontFamily: "NotoSans",
    color: INK,
  },
  band: { position: "absolute", top: 0, left: 0, right: 0, height: 5, backgroundColor: BRAND },
  running: {
    position: "absolute",
    top: 20,
    left: X,
    right: X,
  },
  runningLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: SUBTLE,
    marginBottom: 6,
  },
  header: { flexDirection: "row", justifyContent: "space-between", gap: 24 },
  businessName: { fontSize: 17, fontWeight: "bold", lineHeight: 1.2, marginBottom: 4 },
  muted: { color: MUTED, fontSize: 9.5, lineHeight: 1.45 },
  docLabel: {
    fontSize: 22,
    fontWeight: "bold",
    color: BRAND,
    letterSpacing: 2,
    lineHeight: 1.15,
    textAlign: "right",
    marginBottom: 10,
  },
  metaTable: { width: 200, borderTopWidth: 1, borderTopColor: RULE },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: RULE,
  },
  metaKey: { color: SUBTLE },
  metaValue: { fontWeight: "bold", textAlign: "right" },
  divider: { height: 1, backgroundColor: RULE, marginVertical: 22 },
  label: {
    fontSize: 7.5,
    fontWeight: "bold",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: BRAND,
    marginBottom: 5,
  },
  billRow: { flexDirection: "row", gap: 24, marginBottom: 24 },
  billTo: { flex: 1 },
  partyName: { fontSize: 11.5, fontWeight: "bold", marginBottom: 2 },
  dueBox: {
    width: 200,
    padding: 12,
    backgroundColor: BRAND_SOFT,
    borderWidth: 1,
    borderColor: BRAND_LINE,
    borderRadius: 6,
  },
  dueAmount: { fontSize: 18, fontWeight: "bold", color: BRAND_DEEP, lineHeight: 1.2 },
  dueFor: { marginTop: 6, color: MUTED, fontSize: 8.5 },
  th: {
    flexDirection: "row",
    backgroundColor: BRAND_SOFT,
    borderBottomWidth: 1,
    borderBottomColor: BRAND_LINE,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  thText: {
    fontSize: 7.5,
    fontWeight: "bold",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: BRAND_DEEP,
  },
  tr: {
    flexDirection: "row",
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: RULE,
  },
  colItem: { flex: 3.2, paddingRight: 10, fontSize: 9.5, lineHeight: 1.4 },
  colQty: { flex: 0.8, textAlign: "right" },
  colUnit: { flex: 0.9, textAlign: "right", paddingLeft: 6 },
  colPrice: { flex: 1.3, textAlign: "right" },
  colTotal: { flex: 1.3, textAlign: "right", fontWeight: "bold" },
  totals: { marginTop: 16, marginLeft: "auto", width: 230 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    paddingHorizontal: 10,
    color: MUTED,
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderTopWidth: 2,
    borderTopColor: BRAND,
    fontSize: 12,
    fontWeight: "bold",
    color: BRAND_DEEP,
  },
  note: {
    marginTop: 26,
    padding: 12,
    backgroundColor: ZEBRA,
    borderRadius: 6,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: X,
    right: X,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: RULE,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7.5,
    color: SUBTLE,
  },
  link: { color: BRAND, textDecoration: "none" },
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

export function ClassicTemplate({ m }: { m: PdfModel }) {
  return (
    <Page size="A4" style={s.page}>
      <View style={s.band} fixed />
      {/* From page 2 on: who and which invoice, plus the column names again. */}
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
        <View>
          <Text style={s.docLabel}>INVOICE</Text>
          <View style={s.metaTable}>
            <View style={s.metaRow}>
              <Text style={s.metaKey}>Invoice no.</Text>
              <Text style={s.metaValue}>{m.invoiceNumber}</Text>
            </View>
            <View style={s.metaRow}>
              <Text style={s.metaKey}>Date</Text>
              <Text style={s.metaValue}>{m.date}</Text>
            </View>
            <View style={s.metaRow}>
              <Text style={s.metaKey}>Currency</Text>
              <Text style={s.metaValue}>{m.currency}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={s.divider} />

      <View style={s.billRow}>
        <View style={s.billTo}>
          <Text style={s.label}>Bill to</Text>
          <Text style={s.partyName}>{m.customer.name}</Text>
          {m.customer.email ? <Text style={s.muted}>{m.customer.email}</Text> : null}
          {m.customer.phone ? <Text style={s.muted}>{m.customer.phone}</Text> : null}
        </View>
        <View style={s.dueBox}>
          <Text style={s.label}>Amount due</Text>
          <Text style={s.dueAmount}>{m.total}</Text>
          {m.invoiceTitle && m.business.name ? (
            <Text style={s.dueFor}>For: {m.invoiceTitle}</Text>
          ) : null}
        </View>
      </View>

      <TableHeader />
      {m.rows.map((row, i) => (
        <View
          key={i}
          style={[s.tr, i % 2 === 1 ? { backgroundColor: ZEBRA } : {}]}
          wrap={false}
        >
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
          <Text>
            View online:{" "}
            <Link src={m.shareUrl} style={s.link}>
              {m.shareUrl}
            </Link>
          </Text>
        ) : (
          <Text>Made with Invoice Engine</Text>
        )}
        <Text render={pageLabel} />
      </View>
    </Page>
  );
}
