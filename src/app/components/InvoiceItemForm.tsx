import { roundMoney } from "../../../lib/invoice";
import { INVOICE_UNITS, type Item } from "@/app/types/invoice";

interface InvoiceItemFormProps {
  item: Item;
  index: number;
  canRemove: boolean;
  handleItemChange: (
    index: number,
    field: string,
    value: string | number
  ) => void;
  onRemove: (index: number) => void;
}

export default function InvoiceItemForm({
  item,
  index,
  canRemove,
  handleItemChange,
  onRemove,
}: InvoiceItemFormProps) {
  const unit = item.unit || "pcs";
  const lineTotal = roundMoney((item.quantity || 0) * (item.price || 0));

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 sm:border-0 sm:bg-transparent sm:p-0">
      <div className="grid gap-3 sm:grid-cols-[1fr_80px_90px_110px_auto] sm:items-end">
        <div>
          <label className="field-label">Item / product</label>
          <input
            className="input"
            value={item.name}
            placeholder="Any product or service"
            onChange={(e) => handleItemChange(index, "name", e.target.value)}
          />
        </div>

        <div>
          <label className="field-label">Qty</label>
          <input
            className="input"
            type="number"
            value={Number.isFinite(item.quantity) ? item.quantity : ""}
            min="0"
            step="any"
            placeholder="1"
            onChange={(e) => {
              const raw = e.target.value;
              handleItemChange(
                index,
                "quantity",
                raw === "" ? 0 : Number(raw)
              );
            }}
          />
        </div>

        <div>
          <label className="field-label">Unit</label>
          <select
            className="input"
            value={unit}
            onChange={(e) => handleItemChange(index, "unit", e.target.value)}
          >
            {INVOICE_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label">Price / {unit}</label>
          <input
            className="input"
            type="number"
            value={Number.isFinite(item.price) ? item.price : ""}
            min="0"
            step="any"
            placeholder="0"
            onChange={(e) => {
              const raw = e.target.value;
              handleItemChange(index, "price", raw === "" ? 0 : Number(raw));
            }}
            onBlur={() =>
              handleItemChange(index, "price", roundMoney(item.price || 0))
            }
          />
        </div>

        <div className="flex items-end justify-between gap-2 sm:justify-end">
          <div className="sm:min-w-24 sm:text-right">
            <p className="field-label sm:text-right">Line total</p>
            <p className="py-2 text-sm font-semibold text-gray-900">
              {lineTotal.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          {canRemove ? (
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="btn-ghost mb-1 text-red-600 hover:bg-red-50 hover:text-red-700"
              aria-label={`Remove item ${index + 1}`}
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>

      <p className="mt-2 text-xs text-gray-500">
        Example: Qty <b>{item.quantity || 0}</b> {unit} × Price{" "}
        <b>{item.price || 0}</b> per {unit} ={" "}
        <b>{lineTotal.toFixed(2)}</b>
      </p>
    </div>
  );
}
