import { useSyncExternalStore } from "react";

/**
 * Units a person has used before, kept in their browser so the unit
 * suggestions show their own units first. Nothing is sent to the server.
 */
const STORAGE_KEY = "invoice-engine:recent-units";
const MAX_RECENT = 12;

export function loadRecentUnits(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter((u): u is string => typeof u === "string" && u.trim() !== "")
      : [];
  } catch {
    return [];
  }
}

export function rememberUnits(units: readonly (string | null | undefined)[]) {
  if (typeof window === "undefined") return;
  const used = units.map((u) => u?.trim() ?? "").filter(Boolean);
  if (used.length === 0) return;
  const merged = uniqueUnits([...used, ...loadRecentUnits()]).slice(0, MAX_RECENT);
  snapshot = null;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Storage full or blocked: suggestions just fall back to the defaults.
  }
}

const NO_UNITS: string[] = [];
let snapshot: string[] | null = null;
const subscribeNoop = () => () => {};

/** Recent units for the current browser; empty during server rendering. */
export function useRecentUnits(): string[] {
  return useSyncExternalStore(
    subscribeNoop,
    () => (snapshot ??= loadRecentUnits()),
    () => NO_UNITS
  );
}

/** True once running in the browser after hydration. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

/** Case-insensitive de-duplication that keeps the first spelling seen. */
export function uniqueUnits(units: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const unit of units) {
    const trimmed = unit.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}
