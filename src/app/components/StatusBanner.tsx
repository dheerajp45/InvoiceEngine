import type { ReactNode } from "react";

type Variant = "success" | "error" | "warning" | "info";

const STYLES: Record<Variant, string> = {
  success: "border-green-200 bg-green-50 text-green-800",
  error: "border-red-200 bg-red-50 text-red-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  info: "border-gray-200 bg-gray-50 text-gray-700",
};

/**
 * The coloured message box used across forms. Errors are announced at once
 * (role="alert"); everything else politely (role="status").
 */
export function StatusBanner({
  variant,
  children,
  className = "",
}: {
  variant: Variant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      role={variant === "error" ? "alert" : "status"}
      className={`rounded-lg border px-4 py-2 text-sm ${STYLES[variant]} ${className}`}
    >
      {children}
    </p>
  );
}
