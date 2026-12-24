/** Marks invoices an AI app made over MCP (Invoice.createdVia = "ai_chat"). */
export function AiMadeBadge() {
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-full border border-brand-line bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-deep"
      title="Made by an AI app you connected. Later edits don't change this."
    >
      Made in AI chat
    </span>
  );
}
