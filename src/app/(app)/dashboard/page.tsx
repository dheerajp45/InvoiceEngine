import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "../../../../lib/auth";
import { prisma } from "../../../../lib/prisma";
import { ensureBusinessSettings } from "../../../../lib/business";
import { calculateInvoiceTotal } from "../../../../lib/invoice";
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
  const page = Math.max(1, Number(pageParam) || 1);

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

  const [invoices, filteredCount, totalCount, monthInvoices] =
    await Promise.all([
      prisma.invoice.findMany({
        where,
        include: { items: true },
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      prisma.invoice.count({ where }),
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
    ]);

  // Billed this month, one total per currency (never added across currencies).
  const billed = new Map<string, number>();
  for (const inv of monthInvoices) {
    const code = resolveInvoiceCurrency(inv, business);
    billed.set(code, (billed.get(code) ?? 0) + calculateInvoiceTotal(inv));
  }
  const billedText = [...billed.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([code, sum]) => formatCurrency(sum, code, business.numberLocale))
    .join(" · ");

  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const rows: DashboardInvoiceRow[] = invoices.map((inv) => ({
    id: inv.id,
    publicId: inv.publicId,
    invoiceName: inv.invoiceName,
    invoiceNumber: inv.invoiceNumber,
    customerName: inv.customerName,
    invoiceDate: inv.invoiceDate,
    total: calculateInvoiceTotal(inv),
    currency: resolveInvoiceCurrency(inv, business),
  }));

  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/dashboard?${qs}` : "/dashboard";
  }

  return (
    <div className="page-shell">
      <BusinessProfileBanner business={business} />

      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Invoices
          </h1>
          {totalCount > 0 ? (
            <p className="mt-1.5 text-sm text-gray-600">
              {plural(totalCount, "invoice")}
              {" · "}
              {monthInvoices.length} dated this month
              {billedText ? (
                <>
                  {" · "}
                  <span className="text-gray-900">
                    Billed this month:{" "}
                    <span className="font-medium tabular-nums">{billedText}</span>
                  </span>
                </>
              ) : null}
            </p>
          ) : null}
        </div>
        {totalCount > 0 ? <InvoiceSearch defaultValue={searchQuery} /> : null}
      </div>

      {rows.length === 0 ? (
        <DashboardEmptyState searchQuery={searchQuery || undefined} />
      ) : (
        <>
          <DashboardInvoiceList
            invoices={rows}
            numberLocale={business.numberLocale}
          />

          {totalPages > 1 ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-gray-600">
                Page {safePage} of {totalPages} · {filteredCount} invoices
              </p>
              <div className="flex gap-2">
                {safePage > 1 ? (
                  <Link
                    href={pageHref(safePage - 1)}
                    className="btn-secondary"
                  >
                    Previous
                  </Link>
                ) : null}
                {safePage < totalPages ? (
                  <Link
                    href={pageHref(safePage + 1)}
                    className="btn-secondary"
                  >
                    Next
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
