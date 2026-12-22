import Link from "next/link";
import BrandLogoLink from "@/app/components/BrandLogoLink";
import { siteConfig } from "../../../lib/seo";

const GUIDE_LINKS = [
  { href: "/free-invoice-generator", label: "Free Invoice Generator" },
  { href: "/pdf-invoice-generator", label: "PDF Invoice Generator" },
  { href: "/how-to-create-an-invoice", label: "How to Create an Invoice" },
  {
    href: "/invoice-generator-for-freelancers",
    label: "Invoice Generator for Freelancers",
  },
  { href: "/invoice-vs-receipt", label: "Invoice vs Receipt" },
] as const;

export function LandingFooter() {
  return (
    <footer className="mt-auto border-t border-gray-200/80 bg-white/70 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandLogoLink />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-600">
              A free online invoice generator for freelancers and small
              businesses. Create invoices, export PDFs, and share secure client
              links.
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-900">
              Resources
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {GUIDE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-600 transition-colors hover:text-[#0F766E]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-900">
              Product
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/#faq"
                  className="text-gray-600 transition-colors hover:text-[#0F766E]"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/signin"
                  className="text-gray-600 transition-colors hover:text-[#0F766E]"
                >
                  Log in
                </Link>
              </li>
              <li>
                <Link
                  href="/signup"
                  className="text-gray-600 transition-colors hover:text-[#0F766E]"
                >
                  Get Started
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-gray-200/80 pt-6 text-sm text-gray-500 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}. Free online
            invoice generator for freelancers and businesses.
          </p>
          <p>Built by Dheeraj</p>
        </div>
      </div>
    </footer>
  );
}
