import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import ChangePasswordForm from "./components/change-password-form";
import SetPasswordForm from "./components/set-password-form";
import BusinessSettingsForm from "./components/business-settings-form";
import SignInMethods from "./components/sign-in-methods";
import DeleteAccount from "./components/delete-account";
import BusinessProfileBanner from "@/app/components/BusinessProfileBanner";
import { auth } from "../../../../lib/auth";
import { ensureBusinessSettings } from "../../../../lib/business";
import { prisma } from "../../../../lib/prisma";
import { listConnectedApps } from "../../../../lib/connected-apps";
import { getSiteUrl } from "../../../../lib/seo";
import ConnectedApps from "./components/connected-apps";
import PdfTemplateForm from "./components/pdf-template-form";
import { normalizePdfTemplate } from "../../../../lib/pdf-templates";
import { StatusBanner } from "@/app/components/StatusBanner";

export const metadata: Metadata = {
  title: "Settings",
};

/** Matches session.freshAge in lib/auth.ts. */
function signedInWithin15Minutes(createdAt: Date | string) {
  return Date.now() - new Date(createdAt).getTime() < 15 * 60 * 1000;
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ google?: string; confirm?: string; password?: string }>;
}) {
  const { google, confirm, password } = await searchParams;
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/signin");
  }

  const accounts = await auth.api.listUserAccounts({
    headers: await headers(),
  });

  const hasPassword = Boolean(
    accounts?.some((account) => account.providerId === "credential")
  );
  // Better Auth 1.7 unlinks by its own account id, not the provider name.
  const googleAccountId =
    accounts?.find((account) => account.providerId === "google")?.id ?? null;
  const hasGoogle = Boolean(googleAccountId);
  const recentlySignedIn = signedInWithin15Minutes(session.session.createdAt);

  const [business, invoiceCount, connectedApps] = await Promise.all([
    ensureBusinessSettings(session.user.id),
    prisma.invoice.count({ where: { userId: session.user.id } }),
    listConnectedApps(session.user.id),
  ]);

  const dateFormat = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const appViews = connectedApps.map((app) => ({
    clientId: app.clientId,
    name: app.name,
    returnHost: app.returnHost,
    unverified: app.trust === "unknown",
    connectedOn: dateFormat.format(app.connectedAt),
    lastUsed: app.lastUsedAt ? dateFormat.format(app.lastUsedAt) : null,
  }));

  return (
    <div className="page-shell">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Settings
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Manage your business details and account security.
        </p>
      </div>

      {password === "set" ? (
        <StatusBanner variant="success" className="mb-6">
          Password set. You can now log in with your email too.
        </StatusBanner>
      ) : null}

      <BusinessProfileBanner business={business} variant="settings" />

      <div className="space-y-6">
        <div className="card max-w-lg">
          <h2 className="section-title">Business details</h2>
          <p className="mb-6 text-sm text-gray-600">
            These appear as the &ldquo;From&rdquo; details on every invoice you
            create and share. Your company tax ID goes here — invoice tax
            percentages are set per invoice.
          </p>
          <BusinessSettingsForm
            initial={{
              businessName: business.businessName ?? "",
              address: business.address ?? "",
              taxInfo: business.taxInfo ?? "",
              currency: business.currency,
              numberLocale: business.numberLocale ?? "",
            }}
          />
        </div>

        <div id="pdf-style" className="card max-w-2xl scroll-mt-6">
          <h2 className="section-title">Invoice PDF style</h2>
          <p className="mb-6 text-sm text-gray-600">
            How your invoices look as PDFs: downloads, share-page PDFs and the
            PDF attached to emails. You can change it any time.
          </p>
          <PdfTemplateForm initial={normalizePdfTemplate(business.pdfTemplate)} />
        </div>

        <div className="card max-w-lg">
          <h2 className="section-title">
            {hasPassword ? "Change password" : "Set a password"}
          </h2>
          <p className="mb-6 text-sm text-gray-600">
            {hasPassword
              ? "Update your password. Your other devices and any connected AI apps will be logged out."
              : "Add a password so you can also sign in with email."}
          </p>

          {hasPassword ? <ChangePasswordForm /> : <SetPasswordForm />}
        </div>

        <div id="connected-apps" className="card max-w-lg scroll-mt-6">
          <h2 className="section-title">Connected AI apps</h2>
          <p className="mb-6 text-sm text-gray-600">
            Apps you allowed to make, find, copy and edit your invoices. They
            can&apos;t delete invoices or change these settings.
          </p>
          <ConnectedApps apps={appViews} mcpUrl={`${getSiteUrl()}/api/mcp`} />
        </div>

        <div className="card max-w-lg">
          <h2 className="section-title">Your invoices</h2>
          <p className="mb-4 text-sm text-gray-600">
            Download every invoice as PDFs in one .zip file, for your records or
            your accountant.
          </p>
          {invoiceCount > 0 ? (
            <a href="/api/invoices/export" className="btn-secondary inline-flex" download>
              {invoiceCount === 1
                ? "Download my invoice (.zip)"
                : `Download all ${invoiceCount} invoices (.zip)`}
            </a>
          ) : (
            <p className="text-sm text-gray-600">No invoices yet.</p>
          )}
        </div>

        <div className="card max-w-lg">
          <h2 className="section-title">How you log in</h2>
          <p className="mb-6 text-sm text-gray-600">
            Use email and password, Google, or both.
          </p>
          <SignInMethods
            email={session.user.email}
            emailVerified={Boolean(session.user.emailVerified)}
            hasPassword={hasPassword}
            hasGoogle={hasGoogle}
            googleAccountId={googleAccountId}
            googleError={google === "error"}
          />
        </div>

        <div id="delete-account" className="card max-w-lg scroll-mt-6 border-red-200">
          <h2 className="section-title text-red-800">Delete account</h2>
          <p className="mb-4 text-sm text-gray-600">
            This can&apos;t be undone.
          </p>
          <DeleteAccount
            hasPassword={hasPassword}
            recentlySignedIn={recentlySignedIn}
            invoiceCount={invoiceCount}
            scrollIntoView={confirm === "delete"}
          />
        </div>
      </div>
    </div>
  );
}
