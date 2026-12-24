import type { Metadata } from "next";
import Link from "next/link";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import { ArrowRightIcon, CheckIcon } from "@/components/landing/landing-icons";
import { MarketingPageShell } from "@/components/landing/marketing-page-shell";
import { CopyText } from "@/components/landing/copy-text";
import { CodeBlock } from "@/components/landing/code-block";
import { ConnectSignedInBanner } from "@/components/landing/connect-signed-in-banner";
import { GuideByline, GuideSection, JsonLd } from "@/components/landing/guide-parts";
import { RelatedGuides } from "@/components/landing/marketing-page-shell";
import { MCP_DAILY_LIMIT } from "../../../lib/mcp-limits";
import {
  buildFaqJsonLd,
  buildPageMetadata,
  getSiteUrl,
  type FaqItem,
} from "../../../lib/seo";

const TITLE = "AI invoice generator for ChatGPT and Claude";
const DESCRIPTION =
  "Make invoices in ChatGPT, Claude or Cursor: connect Invoice Engine, sign in once, and create, find and copy invoices by chatting. Free with an account.";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Invoice Generator for ChatGPT & Claude",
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
  "The invoice saved in your account, with your business details on it",
  "The subtotal, tax, discount and total worked out in the chat",
  "Links to open the invoice, download the PDF and share it with your client",
] as const;

const MORE_PROMPTS = [
  "Show my invoices for Acme Corp",
  "What did I invoice this month?",
  "Make the same invoice as last month for Acme, dated today",
  "Give me the PDF link for INV-2026-0004",
  "Change the due date on INV-2026-0004 to 30 January",
] as const;

const GOOD_TO_KNOW = [
  {
    title: "Sign in once",
    body: "The first time you use it, your AI tool opens Invoice Engine to log in (or create a free account) and asks you to allow access. After that it usually stays connected. You may be asked to sign in again after you change your password, disconnect it, or the AI tool resets its connection.",
  },
  {
    title: "Everything is saved",
    body: "Invoices made in chat go straight into your account and dashboard, like the ones you make on the site.",
  },
  {
    title: "What it can and can’t do",
    body: "It can create, list, open, copy and edit your invoices, and total them by currency. It can’t delete invoices, email your clients or change your settings. Do those on the site.",
  },
  {
    title: "Daily limit",
    body: `Up to ${MCP_DAILY_LIMIT} invoices from AI chat per 24 hours, to stop runaway requests. On the website there is no limit.`,
  },
  {
    title: "Your currency, as you say it",
    body: "Prices stay in the currency you give. Invoice Engine never converts currencies. If you don’t name one, your default currency from Settings is used and the chat tells you which.",
  },
  {
    title: "Your business details",
    body: "Your business name, address and tax ID come from Settings and appear on every invoice. If they are missing, the chat tells you.",
  },
] as const;

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "How do I make a ChatGPT invoice?",
    answer:
      "Connect Invoice Engine to ChatGPT with the steps on this page and sign in once. Then ask in a chat, for example: “Make an invoice for Acme Corp, 10 hours of design at $80 an hour.” ChatGPT creates the invoice in your Invoice Engine account and gives you the links to open it, download the PDF and share it.",
  },
  {
    question: "Can ChatGPT create an invoice on its own?",
    answer:
      "ChatGPT can write invoice text, but it doesn’t save invoices, number them or make a PDF your client can open. Connected to Invoice Engine, it works as an AI invoice generator: each invoice is saved to your account with your business details, the next invoice number and the totals worked out.",
  },
  {
    question: "Is it free to make invoices from ChatGPT or Claude?",
    answer: `Yes. Using Invoice Engine from your AI tool is free with a free Invoice Engine account. To stop runaway requests, an account can make up to ${MCP_DAILY_LIMIT} invoices from AI chat per 24 hours. The website has no limit.`,
  },
  {
    question: "Do I need an Invoice Engine account?",
    answer:
      "Yes. The first time you use it, your AI tool opens Invoice Engine so you can log in or create a free account, then asks you to allow access. Your invoices are saved to that account.",
  },
  {
    question: "Which AI apps work with Invoice Engine?",
    answer:
      "Any app that supports remote MCP servers (Model Context Protocol) with sign-in, including ChatGPT, Claude.ai, Claude Desktop, Claude Code and Cursor. In some apps, custom connectors are only on certain plans.",
  },
  {
    question: "What can my AI tool do in my account?",
    answer:
      "It can create invoices, list and search them, open one, copy one, edit one, and total your invoices by currency. It can't delete invoices, email your clients, or change your settings, password or account.",
  },
  {
    question: "How do I disconnect it?",
    answer:
      "Disconnect it in Invoice Engine under Settings → Connected AI apps, or remove Invoice Engine in your AI tool's connector settings. Changing your Invoice Engine password also disconnects every AI app. Your invoices stay in your account.",
  },
  {
    question: "Will the AI convert my prices to another currency?",
    answer:
      "It shouldn’t. Invoice Engine tells the AI to use your prices and currency exactly as you give them and to ask you first if they conflict. If you don't name a currency, your default currency from Settings is used. Invoice Engine itself never converts currencies.",
  },
  {
    question: "What is an MCP server?",
    answer:
      "MCP (Model Context Protocol) is an open standard that lets AI apps use outside tools. Invoice Engine’s MCP server gives your AI tool six tools: create_invoice, list_invoices, get_invoice, duplicate_invoice, update_invoice and summarize_invoices.",
  },
];

const RELATED_GUIDES = [
  {
    href: "/how-to-create-an-invoice",
    title: "How to Create an Invoice",
    description:
      "Every field an invoice needs, with a worked example. Useful before you ask your AI tool for one.",
  },
  {
    href: "/invoice-templates",
    title: "Free invoice templates",
    description:
      "Freelance, hourly and product sales invoices to fill in online or in Excel.",
  },
  {
    href: "/pdf-invoice-generator",
    title: "PDF Invoice Generator",
    description:
      "Make an invoice on the site and download a print-ready PDF, with no signup.",
  },
] as const;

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

export default function ConnectPage() {
  return (
    <MarketingPageShell>
      <article className="mx-auto w-full max-w-4xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <ConnectSignedInBanner mcpUrl={MCP_URL} />
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          AI tools
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          {TITLE}
        </h1>

        <GuideByline path="/connect" headline={TITLE} description={DESCRIPTION} />

        <p className="mt-5 text-lg leading-relaxed text-gray-600">
          Use Invoice Engine as an AI invoice generator: connect it to your AI
          app and sign in once. Then ask for an invoice in plain words: it is
          saved to your account and you get the PDF link in the chat. Free with
          an Invoice Engine account.
        </p>

        <section aria-labelledby="connector-url" className="mt-8 space-y-3">
          <h2 id="connector-url" className="text-sm font-semibold text-gray-900">
            Your connector URL
          </h2>
          <CopyText text={MCP_URL} label="Copy URL" />
          <p className="text-sm text-gray-500">
            Paste this into your AI app. The steps for each app are below. You
            sign in the first time you use it.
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
          <p>You can also ask things like:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            {MORE_PROMPTS.map((prompt) => (
              <li key={prompt}>“{prompt}”</li>
            ))}
          </ul>
        </GuideSection>

        <GuideSection title="Signing in">
          <p>The first time your AI tool uses Invoice Engine:</p>
          <Steps
            steps={[
              <>Your AI tool shows a <Strong>Connect</Strong> or <Strong>Sign in</Strong> button. Click it.</>,
              <>Invoice Engine opens. <Strong>Log in</Strong>, or create a free account. Google works too.</>,
              <>Check what the tool will be allowed to do and click <Strong>Allow</Strong>.</>,
              <>You’re sent back to your chat, connected. You usually won’t need to sign in again, unless you disconnect, change your password or the AI tool resets its connection.</>,
            ]}
          />
        </GuideSection>

        <GuideSection title="ChatGPT">
          <Steps
            steps={[
              <>Open <Strong>Settings → Apps &amp; Connectors → Advanced settings</Strong> and turn on <Strong>Developer mode</Strong>.</>,
              <>Click <Strong>Create</Strong> to add a connector. Name it <Strong>Invoice Engine</Strong>, paste the connector URL and choose <Strong>OAuth</Strong> for authentication.</>,
              <>If ChatGPT warns about custom connectors, tick that you trust it and continue. Then click <Strong>Connect</Strong> and sign in as described above.</>,
              <>In a new chat, turn on Invoice Engine from the <Strong>+</Strong> (tools) menu and ask for an invoice.</>,
            ]}
          />
          <p className="text-sm text-gray-500">
            ChatGPT renames these menus from time to time, and custom connectors
            may depend on your plan. If the tool is missing or seems out of date,
            open the connector in Settings and click Refresh.
          </p>
          <p className="text-sm text-gray-500">
            <Strong>If you don’t see Developer mode:</Strong> your ChatGPT plan
            or workspace may not offer custom connectors yet, or an admin may
            have turned them off. You can still{" "}
            <Link
              href="/free-invoice-generator#try-it"
              className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong"
            >
              make the invoice on the site
            </Link>
            , or use Claude or Cursor instead.
          </p>
        </GuideSection>

        <GuideSection title="Claude.ai and Claude Desktop">
          <Steps
            steps={[
              <>Open <Strong>Settings → Connectors</Strong> and click <Strong>Add custom connector</Strong>.</>,
              <>Name it <Strong>Invoice Engine</Strong>, paste the connector URL and click <Strong>Add</Strong>, then <Strong>Connect</Strong> and sign in.</>,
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
          <p>
            Then type <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-sm text-gray-900">/mcp</code>,
            pick invoice-engine and choose <Strong>Authenticate</Strong> to sign in in your browser.
          </p>
        </GuideSection>

        <GuideSection title="Cursor and other MCP apps">
          <p>
            Add Invoice Engine to the app’s MCP settings, then sign in when the
            app asks. In Cursor, that’s{" "}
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
            href="/signup?next=/connect"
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

      <RelatedGuides guides={RELATED_GUIDES} />
      <LandingFaq
        items={FAQ_ITEMS}
        heading="Questions about using Invoice Engine with AI tools"
        subheading="How connecting ChatGPT, Claude and other AI apps works."
      />
      <JsonLd data={buildFaqJsonLd(FAQ_ITEMS)} />
      <LandingCta
        heading="Create your free account to start"
        description="Sign up once, connect your AI tool, and every invoice you make in chat is saved to your dashboard."
        ctaLabel="Create a free account"
        ctaHref="/signup?next=/connect"
      />
    </MarketingPageShell>
  );
}
