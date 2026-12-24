import type { ReactNode } from "react";

/**
 * Words with a hand-drawn teal stroke under them: the "made by hand, or by
 * chat" mark used on the landing page. Decorative only; the text reads the
 * same without it.
 */
export function HandUnderline({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 300 24"
        preserveAspectRatio="none"
        className="absolute -bottom-[0.18em] left-0 h-[0.38em] w-full text-brand/70"
      >
        <path
          d="M4 15.5C52 7.5 104 5 156 7.2c46 2 92 6.4 140 4.6M18 19.5c58-5 118-6.4 178-4.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
