import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../../../lib/auth";
import { ensureBusinessSettings } from "../../../../lib/business";
import { suggestNextInvoiceNumber } from "../../../../lib/invoice-number";
import BusinessProfileBanner from "@/app/components/BusinessProfileBanner";
import CreateInvoiceForm from "./CreateInvoiceForm";

export const metadata: Metadata = {
  title: "Create Invoice",
};

export default async function CreateInvoicePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/signin");
  }

  const business = await ensureBusinessSettings(session.user.id);
  const suggestedNumber = await suggestNextInvoiceNumber(session.user.id);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Create invoice
        </h1>
        <p className="mt-2 text-gray-600">
          Fill in customer and item details. Your business info is applied
          automatically from Settings.
        </p>
      </div>

      <BusinessProfileBanner business={business} variant="create" />

      <CreateInvoiceForm
        suggestedNumber={suggestedNumber}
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
