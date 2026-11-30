"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { clsx } from "clsx";
import { useAppStore } from "@/stores/appStore";
import { MOBILE_BOTTOM_NAV_ITEMS } from "@/constants";
import { m, LayoutGroup } from "framer-motion";

export function MobileNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentType = searchParams.get("type");

  if (pathname === "/shorts") {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom,0px))] lg:hidden">
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-auto mx-auto max-w-md rounded-2xl glass-dock shadow-2xl"
      >
        <LayoutGroup id="mobile-navigation">
          <div className="grid h-15 grid-cols-5 items-center px-1">
            {MOBILE_BOTTOM_NAV_ITEMS.map((item) => {
              const isPlaylistsFeed = item.href === "/?type=playlist";
              const isActive = isPlaylistsFeed
                ? pathname === "/" && currentType === "playlist"
                : item.href === "/"
                ? pathname === "/" && !currentType
                : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={(e) => {
                    if (item.href === "/" && pathname === "/" && !currentType) {
                      e.preventDefault();
                      useAppStore.getState().triggerFeedReset();
                    }
                  }}
                  className={clsx(
                    "relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-medium active:scale-95 transition-all",
                    isActive
                      ? "text-accent font-semibold"
                      : "text-muted hover:text-foreground",
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  {isActive && (
                    <m.span
                      layoutId="active-mobile-navigation"
                      className="absolute inset-1 rounded-xl bg-accent/12"
                      transition={{ type: "spring", stiffness: 420, damping: 35 }}
                    />
                  )}
                  <Icon className="relative h-5 w-5" aria-hidden="true" />
                  <span className="relative truncate max-w-full">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </LayoutGroup>
      </nav>
    </div>
  );
}
