/**
 * A slow right-to-left strip of currencies, each showing one sample amount in
 * the number format of the place that currency comes from. Rendered on the
 * server, so the page stays static; motion is CSS-only and stops for people
 * who prefer reduced motion.
 */
/** A typical invoice amount for each currency, so every chip reads differently. */
const SAMPLES: readonly { code: string; locale: string; amount: number }[] = [
  { code: "USD", locale: "en-US", amount: 480 },
  { code: "EUR", locale: "de-DE", amount: 1250.5 },
  { code: "GBP", locale: "en-GB", amount: 95 },
  { code: "INR", locale: "en-IN", amount: 45000 },
  { code: "JPY", locale: "ja-JP", amount: 8500 },
  { code: "AUD", locale: "en-AU", amount: 320.4 },
  { code: "CAD", locale: "en-CA", amount: 1180 },
  { code: "CHF", locale: "de-CH", amount: 2450 },
  { code: "AED", locale: "en-AE", amount: 750 },
  { code: "SGD", locale: "en-SG", amount: 260 },
  { code: "BRL", locale: "pt-BR", amount: 1890.9 },
  { code: "MXN", locale: "es-MX", amount: 3200 },
  { code: "ZAR", locale: "en-ZA", amount: 1450 },
  { code: "NGN", locale: "en-NG", amount: 85000 },
  { code: "KES", locale: "en-KE", amount: 12000 },
  { code: "SEK", locale: "sv-SE", amount: 4200 },
  { code: "PLN", locale: "pl-PL", amount: 960 },
  { code: "TRY", locale: "tr-TR", amount: 7500 },
  { code: "IDR", locale: "id-ID", amount: 750000 },
  { code: "PHP", locale: "en-PH", amount: 5600 },
  { code: "KRW", locale: "ko-KR", amount: 150000 },
  { code: "SAR", locale: "ar-SA", amount: 1200 },
];

/**
 * The amount as that country writes it. When the "symbol" is just the code
 * (CHF, AED), it is left out, because the chip already shows the code.
 */
function formatSample(code: string, locale: string, amount: number) {
  const parts = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    numberingSystem: "latn",
  }).formatToParts(amount);
  if (!parts.some((p) => p.type === "currency" && p.value === code)) {
    return parts.map((p) => p.value).join("");
  }
  return parts
    .filter((p) => p.type !== "currency")
    .map((p) => p.value)
    .join("")
    .trim();
}

function Chip({
  code,
  locale,
  amount,
}: {
  code: string;
  locale: string;
  amount: number;
}) {
  return (
    <li className="flex shrink-0 items-center gap-2.5 rounded-full border border-gray-200 bg-white py-1.5 pl-1.5 pr-4 text-sm">
      <span className="rounded-full bg-gray-900 px-2 py-0.5 text-xs font-semibold tracking-wide text-white">
        {code}
      </span>
      <span className="whitespace-nowrap tabular-nums text-gray-700" dir="ltr">
        {formatSample(code, locale, amount)}
      </span>
    </li>
  );
}

export function CurrencyStrip() {
  return (
    <section
      aria-labelledby="currency-strip-heading"
      className="w-full border-y border-gray-200/80 bg-gray-50/60 py-10"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 sm:flex-row sm:items-baseline sm:justify-between sm:px-6">
        <h2
          id="currency-strip-heading"
          className="text-lg font-semibold tracking-tight text-gray-900"
        >
          Bill in your currency
        </h2>
        <p className="text-sm text-gray-600">
          150+ currencies, each written the way it is read at home.
        </p>
      </div>

      <div className="currency-marquee mt-6 overflow-hidden">
        <div className="currency-marquee-track flex w-max gap-3">
          <ul className="flex gap-3" aria-label="Examples of supported currencies">
            {SAMPLES.map((sample) => (
              <Chip key={sample.code} {...sample} />
            ))}
          </ul>
          <ul className="currency-marquee-copy flex gap-3" aria-hidden="true">
            {SAMPLES.map((sample) => (
              <Chip key={sample.code} {...sample} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
