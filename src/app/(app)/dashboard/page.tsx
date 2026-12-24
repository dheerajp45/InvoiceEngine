import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSiteUrl } from "../../../../lib/seo";
import { listConnectedApps } from "../../../../lib/connected-apps";
import { ConnectAiCard } from "./components/connect-ai-card";
import { auth } from "../../../../lib/auth";
import { prisma } from "../../../../lib/prisma";
import { ensureBusinessSettings } from "../../../../lib/business";
import {
  calculateInvoiceTotal,
  calculateLineTotal,
  formatQuantityWithUnit,
} from "../../../../lib/invoice";
import BusinessProfileBanner from "@/app/components/BusinessProfileBanner";
import {
  formatCurrency,
  resolveInvoiceCurrency,
} from "@/app/components/InvoiceDocument";
import { InvoiceSearch } from "./components/invoice-search";
import { DashboardEmptyState } from "./components/dashboard-empty-state";
import {
  DashboardInvoiceList,
  type DashboardInvoiceRow,
} from "./components/dashboard-invoice-list";

export const metadata: Metadata = {
  title: "Invoices",
};

const PAGE_SIZE = 10;

/** Invoice dates are stored as UTC midnight, so the month starts at UTC midnight too. */
function startOfThisMonthUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page: pageParam } = await searchParams;
  const searchQuery = q?.trim() ?? "";
  // Whole pages only: "abc", "0", "-3", "1.5" and "Infinity" all count as page 1.
  const parsedPage = Number.parseInt(pageParam ?? "", 10);
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) redirect("/signin");

  const userId = session.user.id;
  const business = await ensureBusinessSettings(userId);

  const where = {
    userId,
    ...(searchQuery
      ? {
          OR: [
            { invoiceName: { contains: searchQuery, mode: "insensitive" as const } },
            { customerName: { contains: searchQuery, mode: "insensitive" as const } },
            {
              invoiceNumber: {
                contains: searchQuery,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const filteredCount = await prisma.invoice.count({ where });
  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  if (page > totalPages) {
    // e.g. ?page=99, or the last page after deleting its only invoice.
    redirect(pageHref(totalPages));
  }
  const safePage = page;

  const [invoices, totalCount, monthInvoices, connectedApps, viaCounts] =
    await Promise.all([
      prisma.invoice.findMany({
        where,
        include: { items: { orderBy: { id: "asc" } } },
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      prisma.invoice.count({ where: { userId } }),
      prisma.invoice.findMany({
        where: { userId, invoiceDate: { gte: startOfThisMonthUtc() } },
        select: {
          tax: true,
          discount: true,
          currency: true,
          items: { select: { quantity: true, price: true } },
        },
      }),
      listConnectedApps(userId),
      prisma.invoice.groupBy({
        by: ["createdVia"],
        where: { userId },
        _count: { _all: true },
      }),
    ]);

  const madeInChat =
    viaCounts.find((row) => row.createdVia === "ai_chat")?._count._all ?? 0;
  const madeByHand = totalCount - madeInChat;

  // Billed this month, one total per currency (never added across currencies).
  const billed = new Map<string, number>();
  for (const inv of monthInvoices) {
    const code = resolveInvoiceCurrency(inv, business);
    billed.set(code, (billed.get(code) ?? 0) + calculateInvoiceTotal(inv));
  }
  const billedTotals = [...billed.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([code, sum]) => formatCurrency(sum, code, business.numberLocale));
  const monthName = new Intl.DateTimeFormat("en", {
    month: "long",
    timeZone: "UTC",
  }).format(startOfThisMonthUtc());

  const rows: DashboardInvoiceRow[] = invoices.map((inv) => ({
    id: inv.id,
    publicId: inv.publicId,
    invoiceName: inv.invoiceName,
    invoiceNumber: inv.invoiceNumber,
    customerName: inv.customerName,
    invoiceDate: inv.invoiceDate,
    total: calculateInvoiceTotal(inv),
    currency: resolveInvoiceCurrency(inv, business),
    createdVia: inv.createdVia,
    aiClientName: inv.aiClientName,
    itemSummary: summarizeItems(inv.items, resolveInvoiceCurrency(inv, business), business.numberLocale),
  }));

  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/dashboard?${qs}` : "/dashboard";
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <BusinessProfileBanner business={business} />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Your invoices
          </h1>
          <p className="mt-1.5 text-sm text-gray-600">
            Only you can see these, unless you share a link or connect an AI
            app.
          </p>
        </div>
        <Link href="/create" className="btn-primary hidden min-h-11 sm:inline-flex">
          New invoice
        </Link>
      </div>

      {totalCount > 0 ? (
        <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="All invoices" value={String(totalCount)} />
          <Stat
            label={`Billed in ${monthName}`}
            value={billedTotals[0] ?? "—"}
            extra={
              billedTotals.length > 1
                ? billedTotals.slice(1).join(" · ")
                : `${plural(monthInvoices.length, "invoice")} dated this month`
            }
          />
          <Stat
            label="Made in chat"
            value={String(madeInChat)}
            extra="By AI apps you connected"
            accent
          />
          <Stat
            label="Made by hand"
            value={String(madeByHand)}
            extra="On this website"
          />
        </dl>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="min-w-0">
          {totalCount > 0 ? (
            <div className="mb-4">
              <InvoiceSearch defaultValue={searchQuery} />
            </div>
          ) : null}

          {rows.length === 0 ? (
            <DashboardEmptyState searchQuery={searchQuery || undefined} />
          ) : (
            <>
              <DashboardInvoiceList
                invoices={rows}
                numberLocale={business.numberLocale}
              />
              <p className="mt-3 text-xs text-gray-500">
                &ldquo;Made in ChatGPT&rdquo; or &ldquo;Made in Claude&rdquo; marks
                invoices an AI app created for you; the rest you made by hand.
                Editing an invoice later doesn&apos;t change it.
              </p>

              {totalPages > 1 ? (
                <nav
                  aria-label="Pagination"
                  className="mt-6 flex flex-wrap items-center justify-between gap-3"
                >
                  <p className="text-sm text-gray-600">
                    Page {safePage} of {totalPages} · {filteredCount} invoices
                  </p>
                  <div className="flex gap-2">
                    {safePage > 1 ? (
                      <Link
                        href={pageHref(safePage - 1)}
                        className="btn-secondary min-h-11"
                      >
                        Previous
                      </Link>
                    ) : null}
                    {safePage < totalPages ? (
                      <Link
                        href={pageHref(safePage + 1)}
                        className="btn-secondary min-h-11"
                      >
                        Next
                      </Link>
                    ) : null}
                  </div>
                </nav>
              ) : null}
            </>
          )}
        </div>

        <div className="lg:sticky lg:top-6">
          <ConnectAiCard
            mcpUrl={`${getSiteUrl()}/api/mcp`}
            apps={connectedApps}
          />
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  extra,
  accent = false,
}: {
  label: string;
  value: string;
  extra?: string;
  accent?: boolean;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3.5 shadow-sm">
      <dt className="text-sm font-medium text-gray-600">
        <span
          className={`border-b-2 pb-px ${accent ? "border-brand" : "border-transparent"}`}
        >
          {label}
        </span>
      </dt>
      <dd className="mt-1.5 break-words text-2xl font-semibold tabular-nums tracking-tight text-gray-900">
        {value}
      </dd>
      {extra ? (
        <dd className="mt-1 break-words text-sm text-gray-500">{extra}</dd>
      ) : null}
    </div>
  );
}

function summarizeItems(
  items: { name: string; quantity: number; unit: string | null; price: number }[],
  currency: string,
  numberLocale?: string | null
) {
  const first = items[0];
  if (!first) return "";
  const qty = formatQuantityWithUnit(first.quantity, first.unit);
  const price = formatCurrency(first.price, currency, numberLocale);
  const line =
    first.quantity === 1 && !first.unit?.trim()
      ? `${first.name} · ${formatCurrency(calculateLineTotal(first, currency), currency, numberLocale)}`
      : `${first.name} · ${qty} × ${price}`;
  return items.length > 1 ? `${line} + ${items.length - 1} more` : line;
}
