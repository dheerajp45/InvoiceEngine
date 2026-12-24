import type { Metadata } from "next";
import Link from "next/link";
import { LandingCta } from "@/components/landing/landing-cta";
import { LandingFaq } from "@/components/landing/landing-faq";
import { ArrowRightIcon, CheckIcon } from "@/components/landing/landing-icons";
import { MarketingPageShell } from "@/components/landing/marketing-page-shell";
import { CopyText } from "@/components/landing/copy-text";
import { CodeBlock } from "@/components/landing/code-block";
import { ConnectSignedInBanner } from "@/components/landing/connect-signed-in-banner";
import { AuthAwareLink } from "@/components/landing/auth-aware-cta";
import { ChatGptIcon, ClaudeIcon } from "@/components/landing/ai-brand-icons";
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

const SETUP_STEPS = [
  {
    title: "Add the connector in your AI tool",
    body: "Paste the connector URL above into ChatGPT or Claude and name it Invoice Engine. The exact menus for each app are below.",
  },
  {
    title: "Connect, then sign in once",
    body: "Your AI tool opens Invoice Engine so you can log in or create a free account. You see exactly what it will be allowed to do, then click Allow.",
  },
  {
    title: "Ask for an invoice in plain words",
    body: "Try: “Make an invoice for Acme Corp, 10 hours of logo design at $80 an hour, 18% tax.” You get the totals and a PDF link back in the chat.",
  },
  {
    title: "Find it in your dashboard",
    body: "Every invoice made in chat is saved to your account and marked as made in chat. Download, share or edit it there, and disconnect the app any time.",
  },
] as const;

const CAN_DO = [
  { title: "Create invoices in your account", detail: `Up to ${MCP_DAILY_LIMIT} a day from AI chat` },
  { title: "See and search your invoices", detail: "So it can find the right one" },
  { title: "Copy (duplicate) an invoice", detail: "The copy is a new invoice you control" },
  { title: "Edit an invoice", detail: "It confirms the change with you first" },
  { title: "Total your invoices by currency", detail: "Currencies are never added together" },
] as const;

const CANNOT_DO = [
  { title: "Delete your invoices", detail: "Only you can remove them, on the site" },
  { title: "Email your clients", detail: "Sending stays in your hands" },
  { title: "Change your settings, password or account", detail: "Your account stays yours" },
] as const;

const GOOD_TO_KNOW = [
  {
    title: "Sign in once",
    body: "After you click Allow it usually stays connected. You may be asked to sign in again after you change your password, disconnect it, or the AI tool resets its connection.",
  },
  {
    title: "Everything is saved",
    body: "Invoices made in chat go straight into your account and dashboard, like the ones you make on the site.",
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
    <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-gray-600">
      {steps.map((step, index) => (
        <li key={index}>{step}</li>
      ))}
    </ol>
  );
}

function Strong({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-gray-900">{children}</strong>;
}

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[0.8125rem] text-gray-900">
      {children}
    </code>
  );
}

/** One AI app's setup card: its mark, its name, then the exact steps. */
function AppCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white">
          {icon}
        </span>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900">{title}</h3>
      </div>
      <div className="mt-4 space-y-3 text-sm leading-relaxed text-gray-600">{children}</div>
    </section>
  );
}

function CrossIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export default function ConnectPage() {
  return (
    <MarketingPageShell>
      <article className="mx-auto w-full max-w-5xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <ConnectSignedInBanner mcpUrl={MCP_URL} />
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">
          Use with your AI tools
        </p>
        <h1 className="mt-2 max-w-3xl text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          {TITLE}
        </h1>

        <GuideByline path="/connect" headline={TITLE} description={DESCRIPTION} />

        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-gray-600">
          Use Invoice Engine as an AI invoice generator: connect it to ChatGPT
          or Claude, sign in once, and make, find, copy and edit invoices by
          chatting. Every invoice is saved to your account and you get the PDF
          link in the chat. Free with an Invoice Engine account.
        </p>

        <section
          aria-labelledby="connector-url"
          className="mt-8 max-w-3xl rounded-2xl bg-gray-900 p-5 sm:p-6"
        >
          <h2
            id="connector-url"
            className="text-xs font-semibold uppercase tracking-wider text-teal-200"
          >
            Your connector URL: paste this into your AI tool
          </h2>
          <div className="mt-3">
            <CopyText text={MCP_URL} label="Copy URL" tone="dark" />
          </div>
          <p className="mt-3 text-sm text-gray-300">
            You sign in the first time you use it. The steps for each app are
            below.
          </p>
        </section>

        <section aria-labelledby="setup-steps" className="mt-14">
          <h2 id="setup-steps" className="text-2xl font-bold tracking-tight text-gray-900">
            Set up in about two minutes
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2">
            {SETUP_STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 rounded-xl border border-brand-line bg-brand-soft px-4 py-3 text-sm leading-relaxed text-gray-700">
            <Strong>Stuck?</Strong>{" "}
            ChatGPT and Claude rename these menus from
            time to time. If sign-in stalls, remove and re-add the connector,
            then click Refresh in your AI tool&apos;s connector settings.
          </p>
        </section>

        <section aria-labelledby="app-steps" className="mt-14">
          <h2 id="app-steps" className="text-2xl font-bold tracking-tight text-gray-900">
            Steps for your app
          </h2>
          <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
            <AppCard icon={<ChatGptIcon className="size-5 text-gray-900" />} title="ChatGPT">
              <Steps
                steps={[
                  <>Open <Strong>Settings → Apps &amp; Connectors → Advanced settings</Strong> and turn on <Strong>Developer mode</Strong>.</>,
                  <>Click <Strong>Create</Strong> to add a connector. Name it <Strong>Invoice Engine</Strong>, paste the connector URL and choose <Strong>OAuth</Strong>.</>,
                  <>If ChatGPT warns about custom connectors, tick that you trust it and continue. Click <Strong>Connect</Strong> and sign in.</>,
                  <>In a new chat, turn on Invoice Engine from the <Strong>+</Strong> (tools) menu and ask for an invoice.</>,
                ]}
              />
              <p className="text-gray-500">
                <Strong>If you don’t see Developer mode:</Strong> your plan or
                workspace may not offer custom connectors yet, or an admin may
                have turned them off. You can still{" "}
                <Link
                  href="/free-invoice-generator#try-it"
                  className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong"
                >
                  make the invoice on the site
                </Link>
                , or use Claude instead.
              </p>
            </AppCard>

            <AppCard icon={<ClaudeIcon className="size-5" />} title="Claude.ai and Claude Desktop">
              <Steps
                steps={[
                  <>Open <Strong>Settings → Connectors</Strong> and click <Strong>Add custom connector</Strong>.</>,
                  <>Name it <Strong>Invoice Engine</Strong>, paste the connector URL and click <Strong>Add</Strong>, then <Strong>Connect</Strong> and sign in.</>,
                  <>In a new chat, check that Invoice Engine is switched on in the tools menu, then ask for an invoice.</>,
                ]}
              />
              <p className="text-gray-500">
                A connector added on claude.ai also shows up in Claude Desktop
                when you use the same account.
              </p>
            </AppCard>

            <AppCard icon={<ClaudeIcon className="size-5" />} title="Claude Code">
              <p>Run this once in your terminal, then start a new Claude Code session:</p>
              <CopyText text={CLAUDE_CODE_COMMAND} label="Copy" />
              <p>
                Then type <InlineCode>/mcp</InlineCode>, pick invoice-engine and
                choose <Strong>Authenticate</Strong> to sign in in your browser.
              </p>
            </AppCard>

            <AppCard
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className="size-5 text-gray-700" aria-hidden="true">
                  <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z M4 7.5 12 12l8-4.5M12 12v9" />
                </svg>
              }
              title="Cursor and other MCP apps"
            >
              <p>
                Add Invoice Engine to the app’s MCP settings, then sign in when
                the app asks. In Cursor, that’s <InlineCode>~/.cursor/mcp.json</InlineCode>:
              </p>
              <CodeBlock>{GENERIC_CONFIG}</CodeBlock>
              <p>
                Apps that can only run local (stdio) servers can connect through{" "}
                <InlineCode>mcp-remote</InlineCode>, which needs Node.js:
              </p>
              <CodeBlock>{STDIO_CONFIG}</CodeBlock>
            </AppCard>
          </div>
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

        <section
          id="permissions"
          aria-labelledby="permissions-heading"
          className="mt-14 scroll-mt-24 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <h2 id="permissions-heading" className="text-2xl font-bold tracking-tight text-gray-900">
            What connecting allows, and what it never does
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-gray-600">
            Before you click Allow, you see this same list. Up to{" "}
            {MCP_DAILY_LIMIT} invoices a day can be made from AI chat, to stop
            runaway requests; on the website there is no limit. Disconnecting in
            Settings → Connected AI apps, or in your AI tool, stops access
            straight away. Your invoices stay put.
          </p>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                The app will be able to
              </h3>
              <ul className="mt-4 space-y-4">
                {CAN_DO.map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                      <CheckIcon className="size-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-gray-900">{item.title}</span>
                      <span className="block text-sm text-gray-500">{item.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                It won&apos;t be able to
              </h3>
              <ul className="mt-4 space-y-4">
                {CANNOT_DO.map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                      <CrossIcon className="size-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-gray-900">{item.title}</span>
                      <span className="block text-sm text-gray-500">{item.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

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
          <AuthAwareLink
            signedOut={{
              href: "/signup?next=/connect",
              label: (
                <>
                  Create a free account
                  <ArrowRightIcon />
                </>
              ),
            }}
            signedIn={null}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          />
          <Link
            href="/free-invoice-generator#try-it"
            className="inline-flex min-h-11 items-center text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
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
