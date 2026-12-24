import { Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { pageLabel, type PdfModel } from "./model";

const BRAND = "#0f766e";
const BRAND_DEEP = "#134e4a";
const BRAND_SOFT = "#f0fdfa";
const BRAND_LINE = "#ccfbf1";
const ON_BRAND_MUTED = "#ccfbf1";
const INK = "#111827";
const MUTED = "#4b5563";
const SUBTLE = "#6b7280";
const RULE = "#e5e7eb";

const X = 44;
/** Top padding on every page; page 1's header bleeds into it. */
const TOP = 48;
const HERO = 150;

const s = StyleSheet.create({
  page: {
    paddingTop: TOP,
    paddingBottom: 70,
    paddingHorizontal: X,
    fontSize: 9.5,
    fontFamily: "NotoSans",
    color: INK,
  },
  hero: {
    marginTop: -TOP,
    marginHorizontal: -X,
    marginBottom: 28,
    height: HERO,
    backgroundColor: BRAND,
    paddingHorizontal: X,
    paddingTop: 36,
    flexDirection: "row",
    justifyContent: "space-between",
    color: "#ffffff",
  },
  heroName: { fontSize: 20, fontWeight: "bold", lineHeight: 1.2, marginBottom: 6 },
  heroMuted: { color: ON_BRAND_MUTED, fontSize: 9, lineHeight: 1.45 },
  heroLabel: {
    fontSize: 26,
    fontWeight: "bold",
    letterSpacing: 4,
    textAlign: "right",
    marginBottom: 6,
  },
  heroMeta: { textAlign: "right", color: ON_BRAND_MUTED, fontSize: 9 },
  heroMetaStrong: { color: "#ffffff", fontWeight: "bold" },
  running: {
    position: "absolute",
    top: 18,
    left: X,
    right: X,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: BRAND,
  },
  summary: { flexDirection: "row", gap: 20, marginBottom: 26 },
  billTo: {
    flex: 1,
    paddingTop: 4,
  },
  label: {
    fontSize: 7.5,
    fontWeight: "bold",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: SUBTLE,
    marginBottom: 5,
  },
  partyName: { fontSize: 12, fontWeight: "bold", marginBottom: 2 },
  muted: { color: MUTED, fontSize: 9.5, lineHeight: 1.45 },
  callout: {
    width: 230,
    padding: 14,
    backgroundColor: BRAND_SOFT,
    borderWidth: 1,
    borderColor: BRAND_LINE,
    borderRadius: 8,
  },
  calloutAmount: { fontSize: 24, fontWeight: "bold", color: BRAND_DEEP, lineHeight: 1.2 },
  calloutFor: { marginTop: 6, fontSize: 8.5, color: MUTED },
  th: {
    flexDirection: "row",
    backgroundColor: BRAND_DEEP,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  thText: {
    fontSize: 7.5,
    fontWeight: "bold",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: "#ffffff",
  },
  tr: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: RULE,
  },
  colItem: { flex: 3.2, paddingRight: 10, fontSize: 9.5, lineHeight: 1.4 },
  colQty: { flex: 0.8, textAlign: "right" },
  colUnit: { flex: 0.9, textAlign: "right", paddingLeft: 6 },
  colPrice: { flex: 1.3, textAlign: "right" },
  colTotal: { flex: 1.3, textAlign: "right", fontWeight: "bold" },
  totals: { marginTop: 16, marginLeft: "auto", width: 240 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    paddingHorizontal: 12,
    color: MUTED,
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: BRAND,
    borderRadius: 6,
    color: "#ffffff",
    fontSize: 12.5,
    fontWeight: "bold",
  },
  note: {
    marginTop: 26,
    paddingLeft: 12,
    paddingVertical: 4,
    borderLeftWidth: 2,
    borderLeftColor: BRAND,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: X,
    right: X,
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

export function ModernTemplate({ m }: { m: PdfModel }) {
  return (
    <Page size="A4" style={s.page}>
      <View style={s.hero}>
        <View style={{ flex: 1, paddingRight: 24 }}>
          <Text style={s.heroName}>{m.title}</Text>
          {m.business.address ? (
            <Text style={s.heroMuted}>{m.business.address}</Text>
          ) : null}
          {m.business.taxInfo ? (
            <Text style={s.heroMuted}>{m.business.taxInfo}</Text>
          ) : null}
        </View>
        <View>
          <Text style={s.heroLabel}>INVOICE</Text>
          <Text style={s.heroMeta}>
            No. <Text style={s.heroMetaStrong}>{m.invoiceNumber}</Text>
          </Text>
          <Text style={s.heroMeta}>
            Date <Text style={s.heroMetaStrong}>{m.date}</Text>
          </Text>
          <Text style={s.heroMeta}>
            Currency <Text style={s.heroMetaStrong}>{m.currency}</Text>
          </Text>
        </View>
      </View>
      {/* From page 2 on: who and which invoice. */}
      <View style={s.running} fixed>
        <Text render={({ pageNumber }) => (pageNumber > 1 ? m.title : "")} />
        <Text
          render={({ pageNumber }) =>
            pageNumber > 1 ? `Invoice ${m.invoiceNumber} (continued)` : ""
          }
        />
      </View>

      <View style={s.summary}>
        <View style={s.billTo}>
          <Text style={s.label}>Billed to</Text>
          <Text style={s.partyName}>{m.customer.name}</Text>
          {m.customer.email ? <Text style={s.muted}>{m.customer.email}</Text> : null}
          {m.customer.phone ? <Text style={s.muted}>{m.customer.phone}</Text> : null}
        </View>
        <View style={s.callout}>
          <Text style={[s.label, { color: BRAND }]}>Total due</Text>
          <Text style={s.calloutAmount}>{m.total}</Text>
          {m.invoiceTitle && m.business.name ? (
            <Text style={s.calloutFor}>For: {m.invoiceTitle}</Text>
          ) : null}
        </View>
      </View>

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
          <Text>Total due</Text>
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
