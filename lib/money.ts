import { roundMoney } from "./invoice";

/** Used when nothing else tells us which currency a business bills in. */
export const DEFAULT_CURRENCY = "USD";

/** Shown first in currency pickers. */
export const COMMON_CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "INR",
  "CAD",
  "AUD",
  "NZD",
  "SGD",
  "AED",
  "CHF",
  "JPY",
  "ZAR",
] as const;

/** Active ISO 4217 currencies (no funds, metals or test codes). */
export const ALL_CURRENCIES = [
  "AED", "AFN", "ALL", "AMD", "AOA", "ARS", "AUD", "AWG", "AZN", "BAM",
  "BBD", "BDT", "BGN", "BHD", "BIF", "BMD", "BND", "BOB", "BRL", "BSD",
  "BTN", "BWP", "BYN", "BZD", "CAD", "CDF", "CHF", "CLP", "CNY", "COP",
  "CRC", "CUP", "CVE", "CZK", "DJF", "DKK", "DOP", "DZD", "EGP", "ERN",
  "ETB", "EUR", "FJD", "FKP", "GBP", "GEL", "GHS", "GIP", "GMD", "GNF",
  "GTQ", "GYD", "HKD", "HNL", "HTG", "HUF", "IDR", "ILS", "INR", "IQD",
  "IRR", "ISK", "JMD", "JOD", "JPY", "KES", "KGS", "KHR", "KMF", "KPW",
  "KRW", "KWD", "KYD", "KZT", "LAK", "LBP", "LKR", "LRD", "LSL", "LYD",
  "MAD", "MDL", "MGA", "MKD", "MMK", "MNT", "MOP", "MRU", "MUR", "MVR",
  "MWK", "MXN", "MYR", "MZN", "NAD", "NGN", "NIO", "NOK", "NPR", "NZD",
  "OMR", "PAB", "PEN", "PGK", "PHP", "PKR", "PLN", "PYG", "QAR", "RON",
  "RSD", "RUB", "RWF", "SAR", "SBD", "SCR", "SDG", "SEK", "SGD", "SHP",
  "SLE", "SOS", "SRD", "SSP", "STN", "SVC", "SYP", "SZL", "THB", "TJS",
  "TMT", "TND", "TOP", "TRY", "TTD", "TWD", "TZS", "UAH", "UGX", "USD",
  "UYU", "UZS", "VES", "VND", "VUV", "WST", "XAF", "XCD", "XOF", "XPF",
  "YER", "ZAR", "ZMW",
] as const;

const CURRENCY_SET = new Set<string>(ALL_CURRENCIES);

/**
 * How each currency is usually written where it is used. English variants are
 * picked for non-Latin scripts so web pages and PDFs stay readable.
 * Currencies not listed fall back to "en-US" grouping with their own symbol.
 */
const HOME_LOCALE: Record<string, string> = {
  USD: "en-US", EUR: "de-DE", GBP: "en-GB", INR: "en-IN", CAD: "en-CA",
  AUD: "en-AU", NZD: "en-NZ", SGD: "en-SG", HKD: "en-HK", AED: "en-AE",
  SAR: "en-SA", QAR: "en-QA", KWD: "en-KW", BHD: "en-BH", OMR: "en-OM",
  JOD: "en-JO", ILS: "en-IL", EGP: "en-EG", CHF: "de-CH", JPY: "ja-JP",
  CNY: "zh-CN", KRW: "ko-KR", TWD: "zh-TW", ZAR: "en-ZA", NGN: "en-NG",
  KES: "en-KE", GHS: "en-GH", UGX: "en-UG", TZS: "en-TZ", RWF: "en-RW",
  ZMW: "en-ZM", BWP: "en-BW", MUR: "en-MU", MAD: "fr-MA", TND: "fr-TN",
  XOF: "fr-SN", XAF: "fr-CM", SEK: "sv-SE", NOK: "nb-NO", DKK: "da-DK",
  ISK: "is-IS", PLN: "pl-PL", CZK: "cs-CZ", HUF: "hu-HU", RON: "ro-RO",
  BGN: "bg-BG", RSD: "sr-Latn-RS", TRY: "tr-TR", RUB: "ru-RU", UAH: "uk-UA",
  GEL: "ka-GE", BRL: "pt-BR", MXN: "es-MX", ARS: "es-AR", CLP: "es-CL",
  COP: "es-CO", PEN: "es-PE", UYU: "es-UY", PYG: "es-PY", BOB: "es-BO",
  CRC: "es-CR", DOP: "es-DO", GTQ: "es-GT", JMD: "en-JM", TTD: "en-TT",
  IDR: "id-ID", MYR: "ms-MY", PHP: "en-PH", THB: "en-TH", VND: "vi-VN",
  PKR: "en-PK", BDT: "en-BD", LKR: "en-LK", NPR: "en-NP", MVR: "en-MV",
  KZT: "kk-KZ", UZS: "uz-Latn-UZ", FJD: "en-FJ", PGK: "en-PG",
};

/** Optional per-business override, offered in Settings. "" means automatic. */
export const NUMBER_FORMATS: readonly { value: string; label: string }[] = [
  { value: "", label: "Automatic, the way the currency is written at home" },
  { value: "en-US", label: "1,234,567.89" },
  { value: "en-IN", label: "12,34,567.89" },
  { value: "de-DE", label: "1.234.567,89" },
  { value: "fr-FR", label: "1 234 567,89" },
  { value: "de-CH", label: "1’234’567.89" },
];

const NUMBER_FORMAT_SET = new Set(NUMBER_FORMATS.map((f) => f.value));

export function isSupportedCurrency(code: unknown): code is string {
  return typeof code === "string" && CURRENCY_SET.has(code.toUpperCase());
}

export function normalizeCurrency(code?: string | null): string {
  const upper = code?.trim().toUpperCase();
  return upper && CURRENCY_SET.has(upper) ? upper : DEFAULT_CURRENCY;
}

/** Returns a stored number-format value, or null for "automatic". */
export function normalizeNumberLocale(value?: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed && NUMBER_FORMAT_SET.has(trimmed) ? trimmed : null;
}

/**
 * English currency names, fixed in code rather than read from Intl.DisplayNames:
 * Node and browsers ship different ICU data, which would make server-rendered
 * labels differ from the browser's and break hydration.
 */
const CURRENCY_NAMES: Record<string, string> = {
  AED: "United Arab Emirates Dirham", AFN: "Afghan Afghani",
  ALL: "Albanian Lek", AMD: "Armenian Dram", AOA: "Angolan Kwanza",
  ARS: "Argentine Peso", AUD: "Australian Dollar", AWG: "Aruban Florin",
  AZN: "Azerbaijani Manat", BAM: "Bosnia-Herzegovina Convertible Mark",
  BBD: "Barbadian Dollar", BDT: "Bangladeshi Taka", BGN: "Bulgarian Lev",
  BHD: "Bahraini Dinar", BIF: "Burundian Franc", BMD: "Bermudan Dollar",
  BND: "Brunei Dollar", BOB: "Bolivian Boliviano", BRL: "Brazilian Real",
  BSD: "Bahamian Dollar", BTN: "Bhutanese Ngultrum", BWP: "Botswanan Pula",
  BYN: "Belarusian Ruble", BZD: "Belize Dollar", CAD: "Canadian Dollar",
  CDF: "Congolese Franc", CHF: "Swiss Franc", CLP: "Chilean Peso",
  CNY: "Chinese Yuan", COP: "Colombian Peso", CRC: "Costa Rican Colón",
  CUP: "Cuban Peso", CVE: "Cape Verdean Escudo", CZK: "Czech Koruna",
  DJF: "Djiboutian Franc", DKK: "Danish Krone", DOP: "Dominican Peso",
  DZD: "Algerian Dinar", EGP: "Egyptian Pound", ERN: "Eritrean Nakfa",
  ETB: "Ethiopian Birr", EUR: "Euro", FJD: "Fijian Dollar",
  FKP: "Falkland Islands Pound", GBP: "British Pound", GEL: "Georgian Lari",
  GHS: "Ghanaian Cedi", GIP: "Gibraltar Pound", GMD: "Gambian Dalasi",
  GNF: "Guinean Franc", GTQ: "Guatemalan Quetzal", GYD: "Guyanaese Dollar",
  HKD: "Hong Kong Dollar", HNL: "Honduran Lempira", HTG: "Haitian Gourde",
  HUF: "Hungarian Forint", IDR: "Indonesian Rupiah", ILS: "Israeli New Shekel",
  INR: "Indian Rupee", IQD: "Iraqi Dinar", IRR: "Iranian Rial",
  ISK: "Icelandic Króna", JMD: "Jamaican Dollar", JOD: "Jordanian Dinar",
  JPY: "Japanese Yen", KES: "Kenyan Shilling", KGS: "Kyrgyz Som",
  KHR: "Cambodian Riel", KMF: "Comorian Franc", KPW: "North Korean Won",
  KRW: "South Korean Won", KWD: "Kuwaiti Dinar", KYD: "Cayman Islands Dollar",
  KZT: "Kazakhstani Tenge", LAK: "Laotian Kip", LBP: "Lebanese Pound",
  LKR: "Sri Lankan Rupee", LRD: "Liberian Dollar", LSL: "Lesotho Loti",
  LYD: "Libyan Dinar", MAD: "Moroccan Dirham", MDL: "Moldovan Leu",
  MGA: "Malagasy Ariary", MKD: "Macedonian Denar", MMK: "Myanmar Kyat",
  MNT: "Mongolian Tugrik", MOP: "Macanese Pataca", MRU: "Mauritanian Ouguiya",
  MUR: "Mauritian Rupee", MVR: "Maldivian Rufiyaa", MWK: "Malawian Kwacha",
  MXN: "Mexican Peso", MYR: "Malaysian Ringgit", MZN: "Mozambican Metical",
  NAD: "Namibian Dollar", NGN: "Nigerian Naira", NIO: "Nicaraguan Córdoba",
  NOK: "Norwegian Krone", NPR: "Nepalese Rupee", NZD: "New Zealand Dollar",
  OMR: "Omani Rial", PAB: "Panamanian Balboa", PEN: "Peruvian Sol",
  PGK: "Papua New Guinean Kina", PHP: "Philippine Peso",
  PKR: "Pakistani Rupee", PLN: "Polish Zloty", PYG: "Paraguayan Guarani",
  QAR: "Qatari Riyal", RON: "Romanian Leu", RSD: "Serbian Dinar",
  RUB: "Russian Ruble", RWF: "Rwandan Franc", SAR: "Saudi Riyal",
  SBD: "Solomon Islands Dollar", SCR: "Seychellois Rupee",
  SDG: "Sudanese Pound", SEK: "Swedish Krona", SGD: "Singapore Dollar",
  SHP: "St. Helena Pound", SLE: "Sierra Leonean Leone", SOS: "Somali Shilling",
  SRD: "Surinamese Dollar", SSP: "South Sudanese Pound",
  STN: "São Tomé & Príncipe Dobra", SVC: "Salvadoran Colón",
  SYP: "Syrian Pound", SZL: "Swazi Lilangeni", THB: "Thai Baht",
  TJS: "Tajikistani Somoni", TMT: "Turkmenistani Manat", TND: "Tunisian Dinar",
  TOP: "Tongan Paʻanga", TRY: "Turkish Lira", TTD: "Trinidad & Tobago Dollar",
  TWD: "New Taiwan Dollar", TZS: "Tanzanian Shilling",
  UAH: "Ukrainian Hryvnia", UGX: "Ugandan Shilling", USD: "US Dollar",
  UYU: "Uruguayan Peso", UZS: "Uzbekistani Som", VES: "Venezuelan Bolívar",
  VND: "Vietnamese Dong", VUV: "Vanuatu Vatu", WST: "Samoan Tala",
  XAF: "Central African CFA Franc", XCD: "East Caribbean Dollar",
  XOF: "West African CFA Franc", XPF: "CFP Franc", YER: "Yemeni Rial",
  ZAR: "South African Rand", ZMW: "Zambian Kwacha",
};

export function currencyName(code: string): string {
  return CURRENCY_NAMES[code] ?? code;
}

const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(code: string, locale: string, display: "symbol" | "code") {
  const key = `${code}|${locale}|${display}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      currencyDisplay: display,
      numberingSystem: "latn",
    });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

/**
 * Formats money for screens and emails. The locale is fixed by the currency
 * (or the business override), never by the viewer's browser, so the server and
 * browser render identical text and the PDF matches the web page.
 */
export function formatMoney(
  amount: number,
  currency?: string | null,
  numberLocale?: string | null
): string {
  const code = normalizeCurrency(currency);
  const locale = normalizeNumberLocale(numberLocale) ?? HOME_LOCALE[code] ?? "en-US";
  const value = roundMoney(amount);
  try {
    return getFormatter(code, locale, "symbol").format(value);
  } catch {
    return `${code} ${value.toFixed(2)}`;
  }
}

/** Characters the PDF font (Noto Sans) can draw: Latin, punctuation, currency signs. */
const PDF_SAFE = /^[\u0000-\u024F\u00A0\u2009\u200E\u200F\u2019\u202F\u2212\u20A0-\u20C0]*$/;

/** Like formatMoney, but swaps a symbol the PDF font can't draw for the code. */
export function formatMoneyForPdf(
  amount: number,
  currency?: string | null,
  numberLocale?: string | null
): string {
  const formatted = formatMoney(amount, currency, numberLocale);
  if (PDF_SAFE.test(formatted)) return formatted;
  const code = normalizeCurrency(currency);
  const locale = normalizeNumberLocale(numberLocale) ?? HOME_LOCALE[code] ?? "en-US";
  try {
    return getFormatter(code, locale, "code").format(roundMoney(amount));
  } catch {
    return `${code} ${roundMoney(amount).toFixed(2)}`;
  }
}

/** Main currency for a country (ISO 3166 alpha-2), for a sensible default. */
const COUNTRY_CURRENCY: Record<string, string> = {
  US: "USD", GB: "GBP", IN: "INR", CA: "CAD", AU: "AUD", NZ: "NZD",
  SG: "SGD", HK: "HKD", AE: "AED", SA: "SAR", QA: "QAR", KW: "KWD",
  BH: "BHD", OM: "OMR", JO: "JOD", IL: "ILS", EG: "EGP", CH: "CHF",
  LI: "CHF", JP: "JPY", CN: "CNY", KR: "KRW", TW: "TWD", ZA: "ZAR",
  NG: "NGN", KE: "KES", GH: "GHS", UG: "UGX", TZ: "TZS", RW: "RWF",
  ZM: "ZMW", BW: "BWP", MU: "MUR", MA: "MAD", TN: "TND", SN: "XOF",
  CI: "XOF", CM: "XAF", SE: "SEK", NO: "NOK", DK: "DKK", IS: "ISK",
  PL: "PLN", CZ: "CZK", HU: "HUF", RO: "RON", BG: "BGN", RS: "RSD",
  TR: "TRY", RU: "RUB", UA: "UAH", GE: "GEL", BR: "BRL", MX: "MXN",
  AR: "ARS", CL: "CLP", CO: "COP", PE: "PEN", UY: "UYU", PY: "PYG",
  BO: "BOB", CR: "CRC", DO: "DOP", GT: "GTQ", JM: "JMD", TT: "TTD",
  ID: "IDR", MY: "MYR", PH: "PHP", TH: "THB", VN: "VND", PK: "PKR",
  BD: "BDT", LK: "LKR", NP: "NPR", MV: "MVR", KZ: "KZT", UZ: "UZS",
  FJ: "FJD", PG: "PGK", EC: "USD", PA: "USD", SV: "USD", PR: "USD",
  // Euro area
  AT: "EUR", BE: "EUR", HR: "EUR", CY: "EUR", EE: "EUR", FI: "EUR",
  FR: "EUR", DE: "EUR", GR: "EUR", IE: "EUR", IT: "EUR", LV: "EUR",
  LT: "EUR", LU: "EUR", MT: "EUR", NL: "EUR", PT: "EUR", SK: "EUR",
  SI: "EUR", ES: "EUR", MC: "EUR", SM: "EUR", VA: "EUR", AD: "EUR",
  ME: "EUR", XK: "EUR",
};

/**
 * Picks a starting currency from the request: the host's country header when
 * deployed (Vercel), else the region in Accept-Language, else USD.
 */
export function currencyFromRequest(headers: {
  get(name: string): string | null;
}): string {
  const country = headers.get("x-vercel-ip-country")?.toUpperCase();
  if (country && COUNTRY_CURRENCY[country]) return COUNTRY_CURRENCY[country];

  const language = headers.get("accept-language") ?? "";
  return currencyFromLanguages(
    language.split(",").map((part) => part.split(";")[0] ?? "")
  );
}

/** Currency for the first language tag with a known region, e.g. "en-GB" → GBP. */
export function currencyFromLanguages(tags: readonly string[]): string {
  for (const raw of tags) {
    const tag = raw.trim();
    if (!tag) continue;
    try {
      const region = new Intl.Locale(tag).maximize().region;
      if (region && COUNTRY_CURRENCY[region]) return COUNTRY_CURRENCY[region];
    } catch {
      // Ignore malformed language tags.
    }
  }
  return DEFAULT_CURRENCY;
}
