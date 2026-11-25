"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Zero-dependency top navigation progress indicator.
 * Replaces next-nprogress-bar with a tiny GPU-composited bar.
 */
export default function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [state, setState] = useState<"idle" | "loading" | "finishing">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentUrl = `${pathname}?${searchParams.toString()}`;
  const prevUrlRef = useRef(currentUrl);

  // Trigger on internal link clicks
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = (event.target as Element | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!target || target.target === "_blank" || target.hasAttribute("download")) return;

      const href = target.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

      try {
        const nextUrl = new URL(target.href, window.location.origin);
        if (nextUrl.origin !== window.location.origin) return;
        const nextKey = `${nextUrl.pathname}?${nextUrl.searchParams.toString()}`;
        if (nextKey === prevUrlRef.current) return;

        if (timerRef.current) clearTimeout(timerRef.current);
        setState("loading");
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, []);

  // Complete when route finishes updating
  useEffect(() => {
    if (prevUrlRef.current !== currentUrl) {
      prevUrlRef.current = currentUrl;
      if (timerRef.current) clearTimeout(timerRef.current);
      // Finish animation cleanly
      queueMicrotask(() => setState("finishing"));
      timerRef.current = setTimeout(() => setState("idle"), 280);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentUrl]);

  if (state === "idle") return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2.5px] overflow-hidden"
    >
      <div
        className="h-full w-full origin-left bg-accent transition-transform duration-300 ease-out"
        style={{
          transform: state === "loading" ? "scaleX(0.72)" : "scaleX(1)",
          opacity: state === "finishing" ? 0 : 1,
          transition:
            state === "loading"
              ? "transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)"
              : "transform 180ms ease-out, opacity 240ms ease-out 60ms",
        }}
      />
    </div>
  );
}
