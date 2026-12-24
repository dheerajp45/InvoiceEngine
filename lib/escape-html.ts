/**
 * Escapes text before it goes into an email's HTML, so a name like
 * `<a href="https://evil">` shows as plain text instead of a link.
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
