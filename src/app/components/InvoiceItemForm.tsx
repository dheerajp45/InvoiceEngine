import type { KeyboardEvent, ReactNode } from "react";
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
  /** Number of rows (for disabling "Move down" on the last one). */
  count?: number;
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
  onDuplicate?: (index: number) => void;
  onMove?: (index: number, direction: -1 | 1) => void;
  /** Enter in a field: go to the next row's name, or add a row after the last. */
  onEnter?: (index: number) => void;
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

/** id of a row's name input, used to move focus between rows. */
export function itemNameInputId(index: number) {
  return `item-${index}-name`;
}

function RowButton({
  label,
  onClick,
  disabled,
  danger = false,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`inline-flex size-11 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white hover:text-gray-900 disabled:pointer-events-none disabled:opacity-30 sm:size-9 ${
        danger ? "hover:text-red-700" : ""
      }`}
    >
      {children}
    </button>
  );
}

const ICON = "size-4";

export default function InvoiceItemForm({
  item,
  index,
  count = index + 1,
  canRemove,
  currency,
  numberLocale,
  disabled,
  handleItemChange,
  onRemove,
  onDuplicate,
  onMove,
  onEnter,
}: InvoiceItemFormProps) {
  const unit = item.unit?.trim() ?? "";
  const lineTotal = calculateLineTotal(item, currency);
  const idPrefix = `item-${index}`;
  const rowName = item.name.trim() || `item ${index + 1}`;

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    // Enter would submit the whole invoice; in a line item it moves on instead.
    if (e.key !== "Enter" || e.nativeEvent.isComposing || !onEnter) return;
    e.preventDefault();
    onEnter(index);
  }

  return (
    <div className="@container rounded-xl border border-gray-200 bg-gray-50 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Item {index + 1}
        </p>
        <div className="-my-1 flex items-center">
          {onMove ? (
            <>
              <RowButton
                label={`Move ${rowName} up`}
                onClick={() => onMove(index, -1)}
                disabled={disabled || index === 0}
              >
                <svg viewBox="0 0 16 16" className={ICON} fill="none" aria-hidden="true">
                  <path d="M8 13V3M4 7l4-4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </RowButton>
              <RowButton
                label={`Move ${rowName} down`}
                onClick={() => onMove(index, 1)}
                disabled={disabled || index === count - 1}
              >
                <svg viewBox="0 0 16 16" className={ICON} fill="none" aria-hidden="true">
                  <path d="M8 3v10M4 9l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </RowButton>
            </>
          ) : null}
          {onDuplicate ? (
            <RowButton
              label={`Duplicate ${rowName}`}
              onClick={() => onDuplicate(index)}
              disabled={disabled}
            >
              <svg viewBox="0 0 16 16" className={ICON} fill="none" aria-hidden="true">
                <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10.5 3.5v-.5A1.5 1.5 0 009 1.5H4A1.5 1.5 0 002.5 3v5A1.5 1.5 0 004 9.5h.5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </RowButton>
          ) : null}
          <RowButton
            label={`Remove ${rowName}`}
            onClick={() => onRemove(index)}
            disabled={disabled || !canRemove}
            danger
          >
            <svg viewBox="0 0 16 16" className={ICON} fill="none" aria-hidden="true">
              <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.1a1 1 0 001 .9h3.8a1 1 0 001-.9l.6-8.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </RowButton>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 @[18rem]:grid-cols-3 @xl:grid-cols-[minmax(0,1fr)_80px_96px_116px_auto] @xl:items-end">
        <div className="col-span-2 @[18rem]:col-span-3 @xl:col-span-1">
          <label className="field-label" htmlFor={itemNameInputId(index)}>
            Item / product
          </label>
          <input
            id={itemNameInputId(index)}
            className="input"
            value={item.name}
            placeholder="Any product or service"
            required
            disabled={disabled}
            onKeyDown={onKeyDown}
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
            onKeyDown={onKeyDown}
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
            onKeyDown={onKeyDown}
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
            onKeyDown={onKeyDown}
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

        <div className="col-span-2 flex items-center justify-between gap-2 @[18rem]:col-span-3 @xl:col-span-1 @xl:block @xl:min-w-24 @xl:text-right">
          <p className="field-label hidden @xl:block @xl:text-right">Line total</p>
          <p className="truncate text-xs text-gray-500 @xl:hidden">
            {formatQuantityWithUnit(item.quantity || 0, unit)} ×{" "}
            {formatCurrency(item.price || 0, currency, numberLocale)}
          </p>
          <p className="text-sm font-semibold tabular-nums text-gray-900 @xl:py-2">
            {formatCurrency(lineTotal, currency, numberLocale)}
          </p>
        </div>
      </div>
    </div>
  );
}
