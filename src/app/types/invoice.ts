/** Line item used in create/edit invoice forms */
export type Item = {
  name: string;
  quantity: number;
  unit: string;
  price: number;
};

/** Longest unit we accept, so it fits on the invoice and PDF. */
export const MAX_UNIT_LENGTH = 16;

/**
 * Common units offered as suggestions. The unit field is free text, so people
 * can type anything else, or leave it blank for a flat fee.
 */
export const UNIT_SUGGESTIONS = [
  "hrs",
  "days",
  "pcs",
  "kg",
  "g",
  "lb",
  "ltr",
  "ml",
  "m",
  "ft",
  "sq.ft",
  "sq.m",
  "km",
  "box",
  "pack",
  "dozen",
  "pair",
  "set",
  "bottle",
  "bag",
  "session",
  "month",
  "night",
  "page",
  "word",
] as const;
