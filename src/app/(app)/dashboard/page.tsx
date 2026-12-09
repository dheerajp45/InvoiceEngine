import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "../../../../lib/auth";
import { prisma } from "../../../../lib/prisma";
import { ensureBusinessSettings } from "../../../../lib/business";
import {
  calculateInvoiceTotal,
  getStartOfMonth,
} from "../../../../lib/invoice";
import BusinessProfileBanner from "@/app/components/BusinessProfileBanner";
import { DashboardStats } from "./components/dashboard-stats";
import { DashboardEmptyState } from "./components/dashboard-empty-state";
import {
  DashboardInvoiceList,
  type DashboardInvoiceRow,
} from "./components/dashboard-invoice-list";

export const metadata: Metadata = {
  title: "Dashboard",
};

const PAGE_SIZE = 10;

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
  const currency = business.currency ?? "INR";
  const firstName = session.user.name?.split(" ")[0] ?? "there";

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

  const [invoices, filteredCount, totalCount, thisMonthCount, latestInvoice] =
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
      prisma.invoice.count({
        where: {
          userId,
          createdAt: { gte: getStartOfMonth() },
        },
      }),
      prisma.invoice.findFirst({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        select: { invoiceName: true },
      }),
    ]);

  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const rows: DashboardInvoiceRow[] = invoices.map((inv) => ({
    id: inv.id,
    invoiceName: inv.invoiceName,
    invoiceNumber: inv.invoiceNumber,
    customerName: inv.customerName,
    invoiceDate: inv.invoiceDate,
    total: calculateInvoiceTotal(inv),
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

      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-gray-600">
            Welcome back,{" "}
            <span className="font-medium text-gray-900">{firstName}</span>
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Your workspace for creating, managing, and sharing invoices.
          </p>
        </div>
        <Link
          href="/create"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800"
        >
          + New invoice
        </Link>
      </div>

      <div className="mb-6">
        <DashboardStats
          total={totalCount}
          thisMonth={thisMonthCount}
          latestLabel={latestInvoice?.invoiceName ?? null}
        />
      </div>

      <form
        method="GET"
        className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <input
          type="text"
          name="q"
          defaultValue={searchQuery}
          placeholder="Search by invoice, customer, or number..."
          className="input min-w-0 flex-1"
        />
        <div className="flex gap-2">
          <button type="submit" className="btn-secondary shrink-0">
            Search
          </button>
          {searchQuery ? (
            <Link href="/dashboard" className="btn-ghost shrink-0">
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      {rows.length === 0 ? (
        <DashboardEmptyState searchQuery={searchQuery || undefined} />
      ) : (
        <>
          <DashboardInvoiceList invoices={rows} currency={currency} />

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
