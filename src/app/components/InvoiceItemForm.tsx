import {
  calculateLineTotal,
  formatQuantityWithUnit,
  roundMoney,
} from "../../../lib/invoice";
import { formatCurrency } from "@/app/components/InvoiceDocument";
import { MAX_UNIT_LENGTH, type Item } from "@/app/types/invoice";

/** id of the shared <datalist> of unit suggestions rendered by InvoiceForm. */
export const UNIT_LIST_ID = "unit-suggestions";

interface InvoiceItemFormProps {
  item: Item;
  index: number;
  canRemove: boolean;
  currency?: string;
  numberLocale?: string | null;
  disabled?: boolean;
  handleItemChange: (
    index: number,
    field: keyof Item,
    value: string | number
  ) => void;
  onRemove: (index: number) => void;
}

/** Empty number inputs are kept as NaN so the field can be cleared while typing. */
function parseNumberInput(raw: string): number {
  return raw === "" ? NaN : Number(raw);
}

let rowKeySeq = 0;
/** A fresh React key for a line-item row (stable across edits and removals). */
export function newRowKey() {
  rowKeySeq += 1;
  return rowKeySeq;
}

export default function InvoiceItemForm({
  item,
  index,
  canRemove,
  currency,
  numberLocale,
  disabled,
  handleItemChange,
  onRemove,
}: InvoiceItemFormProps) {
  const unit = item.unit?.trim() ?? "";
  const lineTotal = calculateLineTotal(item, currency);
  const idPrefix = `item-${index}`;

  return (
    <div className="@container rounded-xl border border-gray-200 bg-gray-50 p-3">
      <div className="grid grid-cols-2 gap-3 @[18rem]:grid-cols-3 @xl:grid-cols-[minmax(0,1fr)_80px_96px_116px_auto] @xl:items-end">
        <div className="col-span-2 @[18rem]:col-span-3 @xl:col-span-1">
          <label className="field-label" htmlFor={`${idPrefix}-name`}>
            Item / product
          </label>
          <input
            id={`${idPrefix}-name`}
            className="input"
            value={item.name}
            placeholder="Any product or service"
            required
            disabled={disabled}
            onChange={(e) => handleItemChange(index, "name", e.target.value)}
          />
        </div>

        <div>
          <label className="field-label" htmlFor={`${idPrefix}-qty`}>
            Qty
          </label>
          <input
            id={`${idPrefix}-qty`}
            className="input"
            type="number"
            inputMode="decimal"
            value={Number.isFinite(item.quantity) ? item.quantity : ""}
            min="0"
            step="any"
            placeholder="1"
            disabled={disabled}
            onChange={(e) =>
              handleItemChange(index, "quantity", parseNumberInput(e.target.value))
            }
          />
        </div>

        <div>
          <label className="field-label" htmlFor={`${idPrefix}-unit`}>
            Unit
          </label>
          <input
            id={`${idPrefix}-unit`}
            className="input px-2"
            value={item.unit ?? ""}
            list={UNIT_LIST_ID}
            maxLength={MAX_UNIT_LENGTH}
            placeholder="Optional"
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            onChange={(e) => handleItemChange(index, "unit", e.target.value)}
          />
        </div>

        <div className="col-span-2 @[18rem]:col-span-1">
          <label className="field-label truncate" htmlFor={`${idPrefix}-price`}>
            {unit ? `Price / ${unit}` : "Price"}
          </label>
          <input
            id={`${idPrefix}-price`}
            className="input"
            type="number"
            inputMode="decimal"
            value={Number.isFinite(item.price) ? item.price : ""}
            min="0"
            step="any"
            placeholder="0"
            disabled={disabled}
            onChange={(e) =>
              handleItemChange(index, "price", parseNumberInput(e.target.value))
            }
            onBlur={() => {
              if (Number.isFinite(item.price)) {
                handleItemChange(index, "price", roundMoney(item.price, currency));
              }
            }}
          />
        </div>

        <div className="col-span-2 flex items-center justify-between gap-2 @[18rem]:col-span-3 @xl:col-span-1 @xl:items-end @xl:justify-end">
          <div className="min-w-0 @xl:min-w-24 @xl:text-right">
            <p className="field-label hidden @xl:block @xl:text-right">Line total</p>
            <p className="truncate text-xs text-gray-500 @xl:hidden">
              {formatQuantityWithUnit(item.quantity || 0, unit)} ×{" "}
              {formatCurrency(item.price || 0, currency, numberLocale)}
            </p>
            <p className="text-sm font-semibold text-gray-900 @xl:py-2">
              {formatCurrency(lineTotal, currency, numberLocale)}
            </p>
          </div>
          {canRemove ? (
            <button
              type="button"
              onClick={() => onRemove(index)}
              disabled={disabled}
              className="btn-ghost shrink-0 text-red-600 hover:bg-red-50 hover:text-red-700 @xl:mb-1"
              aria-label={`Remove item ${index + 1}`}
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
