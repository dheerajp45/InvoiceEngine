/** Line item used in create/edit invoice forms */
export type Item = {
  name: string;
  quantity: number;
  unit: string;
  price: number;
};

export const INVOICE_UNITS = [
  "pcs",
  "kg",
  "g",
  "ltr",
  "ml",
  "m",
  "cm",
  "sq.ft",
  "hrs",
  "days",
  "box",
  "packet",
  "dozen",
  "set",
] as const;
