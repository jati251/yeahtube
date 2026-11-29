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
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-background/92 backdrop-blur-md pb-[max(0.25rem,env(safe-area-inset-bottom,0px))] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] lg:hidden"
    >
      <LayoutGroup id="mobile-navigation">
        <div className="grid h-16 grid-cols-5 items-center">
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
                  "relative flex min-h-12 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium active:scale-95 transition-all",
                  isActive
                    ? "text-accent font-semibold"
                    : "text-muted hover:text-foreground",
                )}
                aria-current={isActive ? "page" : undefined}
              >
                {isActive && (
                  <m.span
                    layoutId="active-mobile-navigation"
                    className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-accent"
                    transition={{ type: "spring", stiffness: 420, damping: 35 }}
                  />
                )}
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="truncate max-w-full">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </LayoutGroup>
    </nav>
  );
}
