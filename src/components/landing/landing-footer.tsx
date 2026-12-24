import Link from "next/link";
import { AccountFooterLink, AuthAwareLink } from "./auth-aware-cta";
import BrandLogoLink from "@/app/components/BrandLogoLink";
import { siteConfig } from "../../../lib/seo";

const GUIDE_LINKS = [
  { href: "/free-invoice-generator", label: "No-Signup Invoice Generator" },
  { href: "/pdf-invoice-generator", label: "PDF Invoice Generator" },
  { href: "/how-to-create-an-invoice", label: "How to Create an Invoice" },
  {
    href: "/invoice-generator-for-freelancers",
    label: "Invoice Generator for Freelancers",
  },
  { href: "/invoice-vs-receipt", label: "Invoice vs Receipt" },
  { href: "/invoice-templates", label: "Invoice Templates" },
] as const;

const PRODUCT_LINKS = [
  { href: "/connect", label: "Use with your AI tools like ChatGPT, Claude" },
  { href: "/#faq", label: "FAQ" },
] as const;

const COMPANY_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

const linkClass =
  "inline-flex min-h-11 items-center md:min-h-8 text-gray-600 transition-colors hover:text-brand";

const groupLabelClass =
  "text-xs font-semibold uppercase tracking-wider text-gray-900";

export function LandingFooter() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <BrandLogoLink />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-600">
              {siteConfig.tagline} A free online invoice generator for
              freelancers and businesses anywhere.
            </p>
          </div>

          <nav aria-labelledby="footer-guides" className="md:col-span-4">
            <p id="footer-guides" className={groupLabelClass}>
              Guides
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {GUIDE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-product" className="md:col-span-2">
            <p id="footer-product" className={groupLabelClass}>
              Product
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <AuthAwareLink
                  signedOut={{ href: "/signin", label: "Log in" }}
                  signedIn={{ href: "/dashboard", label: "Dashboard" }}
                  className={linkClass}
                />
              </li>
              <AccountFooterLink className={linkClass} />
            </ul>
          </nav>

          <nav aria-labelledby="footer-company" className="md:col-span-2">
            <p id="footer-company" className={groupLabelClass}>
              Company
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-gray-200 pt-6 text-sm text-gray-500 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}
          </p>
          <p>
            Built by{" "}
            <a
              href={siteConfig.creator.website}
              rel="noopener"
              className="underline underline-offset-2 hover:text-brand"
            >
              {siteConfig.creator.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
