import type { Metadata } from "next";
import Link from "next/link";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import { ArrowRightIcon, CheckIcon } from "@/components/landing/landing-icons";
import { MarketingPageShell } from "@/components/landing/marketing-page-shell";
import { CopyText } from "@/components/landing/copy-text";
import { GuideByline, GuideSection, JsonLd } from "@/components/landing/guide-parts";
import { GUEST_DAILY_LIMIT } from "../../../lib/guest-draft";
import {
  buildFaqJsonLd,
  buildPageMetadata,
  getSiteUrl,
  type FaqItem,
} from "../../../lib/seo";

const TITLE = "Use Invoice Engine with your AI tools like ChatGPT and Claude";
const DESCRIPTION =
  "Connect Invoice Engine to ChatGPT, Claude, Claude Code or Cursor and make invoices by chatting. Get a PDF and a link to save it. Free, no account needed.";

export const metadata: Metadata = buildPageMetadata({
  title: "Make Invoices in ChatGPT & Claude (AI Invoice Tool)",
  description: DESCRIPTION,
  path: "/connect",
});

const MCP_URL = `${getSiteUrl()}/api/mcp`;

const CLAUDE_CODE_COMMAND = `claude mcp add --transport http invoice-engine ${MCP_URL}`;

const GENERIC_CONFIG = `{
  "mcpServers": {
    "invoice-engine": {
      "url": "${MCP_URL}"
    }
  }
}`;

const STDIO_CONFIG = `{
  "mcpServers": {
    "invoice-engine": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "${MCP_URL}"]
    }
  }
}`;

const EXAMPLE_PROMPT =
  "Make an invoice for Acme Corp: 10 hours of logo design at $80 an hour, 18% tax. Payment due in 14 days.";

const YOU_GET = [
  "The invoice total worked out in the chat: subtotal, tax, discount and total",
  "A link to download the PDF",
  "A link to view the invoice on Invoice Engine and save it to a free account",
] as const;

const GOOD_TO_KNOW = [
  {
    title: "No account needed",
    body: "Anyone can make invoices from their AI chat. Nothing to sign up for until you want to keep them.",
  },
  {
    title: "Chat invoices last 24 hours",
    body: "The PDF and view links work for 24 hours, then the invoice is deleted. Click “Save to my account” on the view page to keep it for good.",
  },
  {
    title: "Free daily limit",
    body: `Free AI chat use is limited each day (${GUEST_DAILY_LIMIT} invoices a day for most apps). A free account on the site makes unlimited invoices.`,
  },
  {
    title: "Your currency, as you say it",
    body: "Prices stay in the currency you give. Invoice Engine never converts currencies. If you don’t name one, USD is used and the chat tells you.",
  },
  {
    title: "Business details are optional",
    body: "Your business name, address and tax ID go on the invoice if you give them. If not, the chat tells you, and you can add them after saving.",
  },
] as const;

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Is it free to make invoices from ChatGPT or Claude?",
    answer: `Yes. Connecting Invoice Engine and making invoices from your AI chat is free and needs no account. Free AI chat use is limited each day (${GUEST_DAILY_LIMIT} invoices a day for most apps). A free Invoice Engine account makes unlimited invoices on the site.`,
  },
  {
    question: "Do I need an Invoice Engine account?",
    answer:
      "No. The chat gives you a PDF and a link without an account. To keep the invoice longer than 24 hours, edit it later, share it or email it to your client, open the link and click “Save to my account”.",
  },
  {
    question: "Which AI apps work with Invoice Engine?",
    answer:
      "Any app that supports remote MCP servers (Model Context Protocol), including ChatGPT, Claude.ai, Claude Desktop, Claude Code and Cursor. In some apps, custom connectors are only on certain plans.",
  },
  {
    question: "What happens to the invoices I make in chat?",
    answer:
      "Each one is stored for 24 hours so the PDF and view links work, then it is deleted. If you save it to your account, it becomes a normal invoice that only you can see. For the daily limit we keep a scrambled (hashed) version of the connecting IP address, never the address itself.",
  },
  {
    question: "Will the AI convert my prices to another currency?",
    answer:
      "It shouldn’t. Invoice Engine tells the AI to use your prices and currency exactly as you give them and to ask you first if they conflict. Invoice Engine itself never converts currencies.",
  },
  {
    question: "What is an MCP server?",
    answer:
      "MCP (Model Context Protocol) is an open standard that lets AI apps use outside tools. Invoice Engine’s MCP server gives your AI chat one tool, create_invoice, which it uses when you ask for an invoice.",
  },
];

function Steps({ steps }: { steps: readonly React.ReactNode[] }) {
  return (
    <ol className="list-decimal space-y-2 pl-5">
      {steps.map((step, index) => (
        <li key={index}>{step}</li>
      ))}
    </ol>
  );
}

function Strong({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-gray-900">{children}</strong>;
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-sm text-gray-900">
      {children}
    </pre>
  );
}

export default function ConnectPage() {
  return (
    <MarketingPageShell>
      <article className="mx-auto w-full max-w-4xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          AI tools
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          {TITLE}
        </h1>

        <GuideByline path="/connect" headline={TITLE} description={DESCRIPTION} />

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          Connect Invoice Engine to your AI app once. Then ask for an invoice in
          plain words and get a PDF back in the chat. It’s free and you don’t
          need an account.
        </p>

        <section aria-labelledby="connector-url" className="mt-8 space-y-3">
          <h2 id="connector-url" className="text-sm font-semibold text-gray-900">
            Your connector URL
          </h2>
          <CopyText text={MCP_URL} label="Copy URL" />
          <p className="text-sm text-gray-500">
            Paste this into your AI app. The steps for each app are below.
          </p>
        </section>

        <GuideSection title="How it works">
          <p>Once connected, type something like this in a new chat:</p>
          <blockquote className="rounded-2xl border border-gray-200 bg-white p-5 text-gray-900 shadow-sm">
            “{EXAMPLE_PROMPT}”
          </blockquote>
          <p>You get back:</p>
          <ul className="space-y-2.5">
            {YOU_GET.map((item) => (
              <li key={item} className="flex gap-3">
                <CheckIcon className="mt-1 size-4 shrink-0 text-brand" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </GuideSection>

        <GuideSection title="ChatGPT">
          <Steps
            steps={[
              <>Open <Strong>Settings → Apps &amp; Connectors → Advanced settings</Strong> and turn on <Strong>Developer mode</Strong>.</>,
              <>Click <Strong>Create</Strong> to add a connector. Name it <Strong>Invoice Engine</Strong>, paste the connector URL and choose <Strong>No authentication</Strong>.</>,
              <>In a new chat, turn on Invoice Engine from the <Strong>+</Strong> (tools) menu and ask for an invoice.</>,
            ]}
          />
          <p className="text-sm text-gray-500">
            ChatGPT renames these menus from time to time, and custom connectors
            may depend on your plan. If the tool is missing or seems out of date,
            open the connector in Settings and click Refresh.
          </p>
        </GuideSection>

        <GuideSection title="Claude.ai and Claude Desktop">
          <Steps
            steps={[
              <>Open <Strong>Settings → Connectors</Strong> and click <Strong>Add custom connector</Strong>.</>,
              <>Name it <Strong>Invoice Engine</Strong>, paste the connector URL and click <Strong>Add</Strong>.</>,
              <>In a new chat, check that Invoice Engine is switched on in the tools menu, then ask for an invoice.</>,
            ]}
          />
          <p className="text-sm text-gray-500">
            A connector added on claude.ai also shows up in Claude Desktop when
            you use the same account.
          </p>
        </GuideSection>

        <GuideSection title="Claude Code">
          <p>Run this once in your terminal, then start a new Claude Code session:</p>
          <CopyText text={CLAUDE_CODE_COMMAND} label="Copy" />
        </GuideSection>

        <GuideSection title="Cursor and other MCP apps">
          <p>
            Add Invoice Engine to the app’s MCP settings. In Cursor, that’s{" "}
            <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-sm text-gray-900">
              ~/.cursor/mcp.json
            </code>
            :
          </p>
          <CodeBlock>{GENERIC_CONFIG}</CodeBlock>
          <p>
            Apps that can only run local (stdio) servers can connect through{" "}
            <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-sm text-gray-900">
              mcp-remote
            </code>
            , which needs Node.js:
          </p>
          <CodeBlock>{STDIO_CONFIG}</CodeBlock>
        </GuideSection>

        <GuideSection title="Good to know">
          <dl className="grid gap-4 sm:grid-cols-2">
            {GOOD_TO_KNOW.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <dt className="text-base font-semibold tracking-tight text-gray-900">
                  {item.title}
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-gray-600">{item.body}</dd>
              </div>
            ))}
          </dl>
        </GuideSection>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Create a free account
            <ArrowRightIcon />
          </Link>
          <Link
            href="/free-invoice-generator#try-it"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            Or make an invoice on the site, no signup
          </Link>
        </div>
      </article>

      <LandingFaq
        items={FAQ_ITEMS}
        heading="Questions about using Invoice Engine with AI tools"
        subheading="How connecting ChatGPT, Claude and other AI apps works."
      />
      <JsonLd data={buildFaqJsonLd(FAQ_ITEMS)} />
      <LandingCta
        heading="Keep every invoice you make in chat"
        description="A free account saves your chat invoices, your business details and your clients, with unlimited invoices on the site."
        ctaLabel="Create a free account"
      />
    </MarketingPageShell>
  );
}
