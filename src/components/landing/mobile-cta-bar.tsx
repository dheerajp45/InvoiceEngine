"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRightIcon } from "./landing-icons";

/**
 * Phone-only bar that keeps the main action in reach on a long page.
 * It appears once the hero button has scrolled away and hides again when
 * the final call to action reaches the viewport. It also steps aside while
 * the try-it section is on screen, so it never covers that form's buttons.
 */
export function MobileCtaBar({
  startId = "hero-cta",
  endId = "final-cta",
  avoidId = "try-it",
}: {
  startId?: string;
  endId?: string;
  avoidId?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const start = document.getElementById(startId);
    const end = document.getElementById(endId);
    const avoid = document.getElementById(avoidId);
    if (!start) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const pastStart = start.getBoundingClientRect().bottom < 0;
      const beforeEnd = end
        ? end.getBoundingClientRect().top > window.innerHeight
        : true;
      const avoidRect = avoid?.getBoundingClientRect();
      const overAvoided = avoidRect
        ? avoidRect.top < window.innerHeight && avoidRect.bottom > 0
        : false;
      setVisible(pastStart && beforeEnd && !overAvoided);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [startId, endId, avoidId]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] transition-transform duration-200 motion-reduce:transition-none sm:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
      aria-hidden={!visible}
    >
      <Link
        href="/signup"
        tabIndex={visible ? 0 : -1}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gray-900 px-5 text-sm font-medium text-white"
      >
        Create your first invoice, free
        <ArrowRightIcon />
      </Link>
    </div>
  );
}
