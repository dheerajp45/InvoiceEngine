import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  asLink?: boolean;
  href?: string;
};

/** Icon mark from public/logo-icon-landing.svg plus the wordmark set in the page font. */
export function BrandLogo({ className, asLink = false, href = "/" }: BrandLogoProps) {
  const mark = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-lg font-semibold tracking-tight text-gray-900",
        className
      )}
    >
      <Image
        src="/logo-icon-landing.svg"
        alt=""
        width={32}
        height={32}
        priority
        unoptimized
        className="-my-1 size-[1.75em]"
      />
      <span>
        Invoice <span className="text-brand">Engine</span>
      </span>
    </span>
  );

  if (asLink) {
    return (
      <Link
        href={href}
        className="inline-flex min-h-11 shrink-0 items-center rounded-lg"
      >
        {mark}
      </Link>
    );
  }

  return mark;
}
