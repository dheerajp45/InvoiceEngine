import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { prisma } from "../../../../../../lib/prisma";
import { auth } from "../../../../../../lib/auth";
import { ensureBusinessSettings } from "../../../../../../lib/business";
import EditInvoiceForm from "@/app/components/EditInvoiceForm";

export const metadata: Metadata = {
  title: "Edit Invoice",
};

export default async function EditInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/signin");
  }

  const { id } = await params;

  const [invoice, business] = await Promise.all([
    prisma.invoice.findFirst({
      where: { userId: session.user.id, id },
      include: { items: { orderBy: { id: "asc" } } },
    }),
    ensureBusinessSettings(session.user.id),
  ]);

  if (!invoice) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Edit invoice
        </h1>
        <p className="mt-2 text-gray-600">
          Update the details below and save your changes.
        </p>
      </div>

      <EditInvoiceForm
        invoice={invoice}
        id={id}
        business={{
          businessName: business.businessName,
          address: business.address,
          taxInfo: business.taxInfo,
          currency: business.currency,
          numberLocale: business.numberLocale,
          logoUrl: business.logoUrl,
        }}
      />
    </div>
  );
}
