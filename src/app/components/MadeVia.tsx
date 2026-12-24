import { ChatGptIcon, ClaudeIcon } from "@/components/landing/ai-brand-icons";

type KnownApp = "chatgpt" | "claude" | null;

/**
 * Turns an OAuth client's self-chosen name into a short label: anything
 * mentioning ChatGPT/OpenAI reads "ChatGPT", anything mentioning Claude reads
 * "Claude", other names are trimmed to 24 characters, no name means a
 * generic "AI chat".
 */
export function aiAppLabel(name: string | null | undefined): {
  label: string;
  app: KnownApp;
} {
  const clean = name?.trim() ?? "";
  if (/chatgpt|openai/i.test(clean)) return { label: "ChatGPT", app: "chatgpt" };
  if (/claude/i.test(clean)) return { label: "Claude", app: "claude" };
  if (!clean) return { label: "AI chat", app: null };
  return {
    label: clean.length > 24 ? `${clean.slice(0, 23).trimEnd()}…` : clean,
    app: null,
  };
}

function ChatIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <path
        d="M3 3.5h10a1 1 0 0 1 1 1v5.5a1 1 0 0 1-1 1H7.5L4.5 13.5v-2.5H3a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Where an invoice came from. Invoices an AI app made (Invoice.createdVia =
 * "ai_chat") read "Made in ChatGPT" / "Made in Claude" with the app's mark and
 * a teal underline; website invoices read "Made by hand" in gray, or show
 * nothing when `showHand` is false (the dashboard list, to keep rows quiet).
 * Later edits don't change it.
 */
export function MadeVia({
  via,
  aiClientName,
  showHand = true,
  className = "",
}: {
  via: string | null | undefined;
  aiClientName?: string | null;
  showHand?: boolean;
  className?: string;
}) {
  const inChat = via === "ai_chat";
  if (!inChat && !showHand) return null;

  if (!inChat) {
    return (
      <span
        className={`inline-flex shrink-0 items-center text-xs font-medium text-gray-600 ${className}`}
        title="Made on the Invoice Engine website."
      >
        <span className="border-b-2 border-gray-300 pb-px leading-tight">
          Made by hand
        </span>
      </span>
    );
  }

  const { label, app } = aiAppLabel(aiClientName);
  const icon = "size-3.5 shrink-0";
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-brand-deep ${className}`}
      title={`Made by ${label === "AI chat" ? "an AI app" : label} after you connected it. Later edits don't change this.`}
    >
      {app === "chatgpt" ? (
        <ChatGptIcon className={`${icon} text-gray-900`} />
      ) : app === "claude" ? (
        <ClaudeIcon className={icon} />
      ) : (
        <ChatIcon className={`${icon} text-brand`} />
      )}
      <span className="border-b-2 border-brand pb-px leading-tight">
        Made in {label}
      </span>
    </span>
  );
}
