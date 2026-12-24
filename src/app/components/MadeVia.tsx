/**
 * Where an invoice came from: typed on the website ("Made by hand") or made
 * by a connected AI app over MCP ("Made in chat", Invoice.createdVia =
 * "ai_chat"). Shown as a quiet underlined label rather than a pill, so a list
 * of invoices still reads like a ledger. Later edits don't change it.
 */
export function MadeVia({
  via,
  className = "",
}: {
  via: string | null | undefined;
  className?: string;
}) {
  const inChat = via === "ai_chat";
  return (
    <span
      className={`inline-flex shrink-0 items-center text-xs font-medium ${
        inChat ? "text-brand-deep" : "text-gray-600"
      } ${className}`}
      title={
        inChat
          ? "Made by an AI app you connected. Later edits don't change this."
          : "Made on the Invoice Engine website."
      }
    >
      <span
        className={`border-b-2 pb-px leading-tight ${
          inChat ? "border-brand" : "border-gray-300"
        }`}
      >
        {inChat ? "Made in chat" : "Made by hand"}
      </span>
    </span>
  );
}
