type HeroIllustrationProps = {
  className?: string;
};

/**
 * The invoice editor with its live preview, drawn from the real create screen.
 * Three kinds of business in one invoice, and the math is real:
 * 480 + 400 + 45 = 925; 10% tax = 92.50; total 1,017.50.
 */
const C = {
  ink: "#0F172A",
  body: "#1E293B",
  slate: "#475569",
  label: "#64748B",
  line: "#E2E8F0",
  brandDeep: "#134E4A",
  brandSoft: "#F0FDFA",
  brandLine: "#CCFBF1",
  brand: "#0F766E",
};


const ITEMS = [
  { name: "Logo design", detail: "12 hrs × $40", amount: "$480.00" },
  { name: "Printed T-shirts", detail: "50 pcs × $8", amount: "$400.00" },
  { name: "Coffee beans", detail: "2.5 kg × $18", amount: "$45.00" },
] as const;

function Annotation({
  children,
  side,
  top,
  delayed = false,
}: {
  children: React.ReactNode;
  side: "left" | "right";
  top: string;
  delayed?: boolean;
}) {
  const isLeft = side === "left";
  return (
    <div
      aria-hidden="true"
      style={{ top }}
      className={`absolute hidden -translate-y-1/2 items-center gap-2 xl:flex ${
        isLeft ? "right-[calc(100%-1.25rem)] flex-row" : "left-[calc(100%-1.25rem)] flex-row-reverse"
      }`}
    >
      <span
        className={`hero-float ${delayed ? "hero-float-delay" : ""} w-32 text-xs font-medium leading-snug text-brand-strong ${
          isLeft ? "text-right" : "text-left"
        }`}
      >
        {children}
      </span>
      <span className="h-px w-6 bg-brand/40" />
      <span className="size-2 shrink-0 rounded-full bg-brand ring-4 ring-brand-soft" />
    </div>
  );
}

export function HeroIllustration({ className }: HeroIllustrationProps) {
  return (
    <div className={`relative mx-auto w-full ${className ?? ""}`}>
      <svg
        className="relative block w-full tabular-nums"
        viewBox="-8 -6 356 452"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="The Invoice Engine editor: line items entered as quantity, unit and price, such as 12 hours of logo design at $40 and 2.5 kg of coffee beans at $18, with a live preview showing a total of $1,017.50."
      >
        <defs>
          <filter id="hero-v3-shadow" x="-10%" y="-8%" width="120%" height="120%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0F172A" floodOpacity="0.08" />
          </filter>
          <filter id="hero-v3-shadow-lg" x="-15%" y="-10%" width="130%" height="125%">
            <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#0F172A" floodOpacity="0.16" />
          </filter>
        </defs>
        <g filter="url(#hero-v3-shadow)">
          <rect x={0} y={0} width={300} height={262} rx={14} fill="#FFFFFF" stroke={C.line} />
        </g>
        <text x={16} y={30} fill={C.ink} fontSize="14" fontWeight="700">New invoice</text>
        <g fill={C.label} fontSize="12" fontWeight="600">
          <text x={16} y={58}>Item</text>
          <text x={136} y={58}>Qty</text>
          <text x={184} y={58}>Unit</text>
          <text x={246} y={58}>Price</text>
        </g>
        {[
          ["Logo design", "12", "hrs", "40"],
          ["Printed T-shirts", "50", "pcs", "8"],
          ["Coffee beans", "2.5", "kg", "18"],
        ].map(([name, qty, unit, price], i) => {
          const y = 68 + i * 38;
          const active = i === 2;
          return (
            <g key={name}>
              <rect x={16} y={y} width={114} height={30} rx={7} fill="#FFFFFF" stroke="#D1D5DB" />
              <text x={24} y={y + 20} fill={C.ink} fontSize="12.5">{name}</text>
              <rect x={136} y={y} width={42} height={30} rx={7} fill="#FFFFFF" stroke="#D1D5DB" />
              <text x={144} y={y + 20} fill={C.ink} fontSize="12.5">{qty}</text>
              <rect x={184} y={y} width={56} height={30} rx={7} fill="#FFFFFF" stroke="#D1D5DB" />
              <text x={191} y={y + 20} fill={C.ink} fontSize="12.5">{unit}</text>
              <path d={`M232 ${y + 13}l2.5 2.5 2.5-2.5`} stroke={C.label} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              {active ? <rect x={243} y={y - 3} width={46} height={36} rx={9} fill={C.brandSoft} stroke={C.brandLine} strokeWidth="3" /> : null}
              <rect x={246} y={y} width={40} height={30} rx={7} fill="#FFFFFF" stroke={active ? C.brand : "#D1D5DB"} strokeWidth={active ? 1.5 : 1} />
              <text x={253} y={y + 20} fill={C.ink} fontSize="12.5">{price}</text>
              {active ? <path d={`M270 ${y + 8}V${y + 23}`} stroke={C.brand} strokeWidth="1.5" /> : null}
            </g>
          );
        })}
        <text x={16} y={206} fill={C.brand} fontSize="12.5" fontWeight="600">+ Add item</text>
        <path d="M16 220H284" stroke={C.line} />
        <text x={16} y={248} fill={C.slate} fontSize="12">Tax %</text>
        <rect x={56} y={230} width={40} height={26} rx={7} fill="#FFFFFF" stroke="#D1D5DB" />
        <text x={66} y={248} fill={C.ink} fontSize="12.5">10</text>
        <g transform="translate(132 196)">
          <g filter="url(#hero-v3-shadow-lg)">
            <rect x={0} y={0} width={210} height={238} rx={12} fill="#FFFFFF" stroke={C.line} />
          </g>
          <rect x={12} y={12} width={88} height={22} rx={11} fill={C.brandSoft} stroke={C.brandLine} />
          <text x={56} y={27} textAnchor="middle" fill={C.brandDeep} fontSize="12" fontWeight="600">Live preview</text>
          <text x={14} y={60} fill={C.ink} fontSize="13" fontWeight="700">Harbor &amp; Co.</text>
          {ITEMS.map((item, i) => (
            <g key={item.name}>
              <text x={14} y={86 + i * 22} fill={C.body} fontSize="12">{item.name}</text>
              <text x={196} y={86 + i * 22} textAnchor="end" fill={C.ink} fontSize="12" fontWeight="600">{item.amount}</text>
            </g>
          ))}
          <path d="M14 144H196" stroke={C.line} />
          <text x={14} y={164} fill={C.slate} fontSize="12">Tax 10%</text>
          <text x={196} y={164} textAnchor="end" fill={C.ink} fontSize="12">$92.50</text>
          <rect x={8} y={178} width={194} height={36} rx={8} fill={C.brandSoft} />
          <text x={18} y={201} fill={C.brandDeep} fontSize="13" fontWeight="600">Total</text>
          <text x={194} y={202} textAnchor="end" fill={C.brandDeep} fontSize="16" fontWeight="700">$1,017.50</text>
        </g>
      </svg>

      <Annotation side="left" top="29%">
        Any unit: hours, kilos, pieces or your own
      </Annotation>
      <Annotation side="left" top="55%" delayed>
        Tax and total worked out as you type
      </Annotation>
    </div>
  );
}
