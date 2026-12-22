import {
  ALL_CURRENCIES,
  COMMON_CURRENCIES,
  currencyName,
} from "../../../lib/money";

type CurrencySelectProps = {
  id: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  disabled?: boolean;
  className?: string;
};

const COMMON = new Set<string>(COMMON_CURRENCIES);
const OTHERS = ALL_CURRENCIES.filter((code) => !COMMON.has(code));

/** Native select: common currencies first, then every other active currency A–Z. */
export default function CurrencySelect({
  id,
  name,
  value,
  defaultValue,
  onChange,
  disabled,
  className = "input",
}: CurrencySelectProps) {
  return (
    <select
      id={id}
      name={name}
      className={className}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      onChange={onChange ? (e) => onChange(e.target.value) : undefined}
    >
      <optgroup label="Common">
        {COMMON_CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {code} · {currencyName(code)}
          </option>
        ))}
      </optgroup>
      <optgroup label="All currencies">
        {OTHERS.map((code) => (
          <option key={code} value={code}>
            {code} · {currencyName(code)}
          </option>
        ))}
      </optgroup>
    </select>
  );
}
