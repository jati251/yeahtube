"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Home,
  PlaySquare,
  TrendingUp,
  Bookmark,
  Clock,
  Upload,
  Settings,
  Shield,
  Compass,
  ListVideo,
} from "lucide-react";
import { clsx } from "clsx";
import { useAppStore } from "@/stores/appStore";

interface SidebarProps {
  collapsed: boolean;
  isAdmin?: boolean;
  isAuthenticated?: boolean;
  categories?: { id: number; name: string; slug: string }[];
}

const PRIMARY_ITEMS = [
  { href: "/", label: "Home", icon: Home, isHome: true },
  { href: "/shorts", label: "Shorts", icon: PlaySquare },
  { href: "/trending", label: "Trending", icon: TrendingUp },
  { href: "/?type=playlist", label: "Playlists", icon: ListVideo },
] as const;

const YOU_ITEMS = [
  { href: "/playlists", label: "Library", icon: Bookmark, matchPrefix: true },
  { href: "/history", label: "History", icon: Clock },
] as const;

export function Sidebar({
  collapsed,
  isAdmin = false,
  isAuthenticated = false,
  categories = [],
}: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentType = searchParams.get("type");
  const currentCategory = searchParams.get("category");

  if (pathname === "/shorts") {
    return null;
  }

  const isItemActive = (href: string, isHome?: boolean, matchPrefix?: boolean) => {
    if (href === "/?type=playlist") {
      return pathname === "/" && currentType === "playlist";
    }
    if (isHome) {
      return pathname === "/" && !currentType && !currentCategory;
    }
    if (matchPrefix) {
      return pathname.startsWith(href);
    }
    return pathname === href;
  };

  if (collapsed) {
    const miniItems = [
      { href: "/", label: "Home", icon: Home, isHome: true },
      { href: "/shorts", label: "Shorts", icon: PlaySquare },
      { href: "/trending", label: "Trending", icon: TrendingUp },
      { href: "/playlists", label: "Library", icon: Bookmark, matchPrefix: true },
      { href: "/history", label: "History", icon: Clock },
    ];

    return (
      <aside
        data-sidebar="true"
        aria-label="Sidebar navigation"
        className="fixed left-3 top-[74px] bottom-3 z-30 hidden w-[68px] flex-col items-center gap-1.5 overflow-y-auto rounded-2xl glass-dock px-1.5 py-3 shadow-lg scrollbar-none lg:flex"
      >
        {miniItems.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.href, item.isHome, item.matchPrefix);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => {
                if (item.isHome && pathname === "/" && !currentType && !currentCategory) {
                  e.preventDefault();
                  useAppStore.getState().triggerFeedReset();
                }
              }}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex w-full flex-col items-center justify-center gap-1 rounded-xl py-2.5 px-1 text-[10px] font-medium transition-all",
                active
                  ? "bg-accent/15 text-accent font-semibold"
                  : "text-muted hover:bg-surface-hover hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
      </aside>
    );
  }

  return (
    <aside
      data-sidebar="true"
      aria-label="Sidebar navigation"
      className="fixed left-3 top-[74px] bottom-3 z-30 hidden w-[224px] flex-col overflow-y-auto rounded-2xl glass-dock px-2.5 py-3 shadow-lg scrollbar-none lg:flex"
    >
      {/* Primary Section */}
      <nav aria-label="Primary" className="space-y-1">
        {PRIMARY_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.href, "isHome" in item ? item.isHome : false);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => {
                if ("isHome" in item && item.isHome && pathname === "/" && !currentType && !currentCategory) {
                  e.preventDefault();
                  useAppStore.getState().triggerFeedReset();
                }
              }}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "relative flex min-h-10 items-center gap-3.5 rounded-xl px-3 text-sm transition-all",
                active
                  ? "bg-accent/15 font-semibold text-accent"
                  : "font-medium text-foreground/85 hover:bg-surface-hover hover:text-foreground",
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-accent"
                />
              )}
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="my-3 border-t border-line/70" />

      {/* Your Space */}
      <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
        Your Space
      </div>
      <nav aria-label="Your space" className="space-y-1">
        {YOU_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.href, false, "matchPrefix" in item ? item.matchPrefix : false);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "relative flex min-h-10 items-center gap-3.5 rounded-xl px-3 text-sm transition-all",
                active
                  ? "bg-accent/15 font-semibold text-accent"
                  : "font-medium text-foreground/85 hover:bg-surface-hover hover:text-foreground",
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-accent"
                />
              )}
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        {isAuthenticated && (
          <Link
            href="/upload"
            aria-current={pathname.startsWith("/upload") ? "page" : undefined}
            className={clsx(
              "relative flex min-h-10 items-center gap-3.5 rounded-xl px-3 text-sm transition-all",
              pathname.startsWith("/upload")
                ? "bg-accent/15 font-semibold text-accent"
                : "font-medium text-foreground/85 hover:bg-surface-hover hover:text-foreground",
            )}
          >
            {pathname.startsWith("/upload") && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-accent"
              />
            )}
            <Upload className="h-[18px] w-[18px] shrink-0 text-sky-500" aria-hidden="true" />
            <span className="truncate">Upload Media</span>
          </Link>
        )}
      </nav>

      {/* Explore Categories */}
      {categories.length > 0 && (
        <>
          <div className="my-3 border-t border-line/70" />
          <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Channels
          </div>
          <nav aria-label="Categories" className="space-y-0.5">
            {categories.slice(0, 8).map((cat) => {
              const active = pathname === "/" && currentCategory === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={`/?category=${encodeURIComponent(cat.slug)}`}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "flex min-h-9 items-center gap-3 rounded-xl px-3 text-sm transition-colors",
                    active
                      ? "bg-accent/15 font-semibold text-accent"
                      : "font-medium text-foreground/80 hover:bg-surface-hover hover:text-foreground",
                  )}
                >
                  <Compass
                    className={clsx("h-4 w-4 shrink-0", active ? "text-accent" : "text-muted")}
                    aria-hidden="true"
                  />
                  <span className="truncate">{cat.name}</span>
                </Link>
              );
            })}
          </nav>
        </>
      )}

      {/* Settings & Admin */}
      <div className="mt-auto pt-3">
        <div className="mb-2.5 border-t border-line/70" />
        <nav aria-label="Settings" className="space-y-0.5">
          <Link
            href="/settings"
            aria-current={pathname.startsWith("/settings") ? "page" : undefined}
            className={clsx(
              "flex min-h-9 items-center gap-3 rounded-xl px-3 text-sm transition-colors",
              pathname.startsWith("/settings")
                ? "bg-accent/15 font-semibold text-accent"
                : "font-medium text-foreground/80 hover:bg-surface-hover hover:text-foreground",
            )}
          >
            <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Settings</span>
          </Link>

          {isAdmin && (
            <Link
              href="/admin"
              aria-current={pathname.startsWith("/admin") ? "page" : undefined}
              className={clsx(
                "flex min-h-9 items-center gap-3 rounded-xl px-3 text-sm transition-colors",
                pathname.startsWith("/admin")
                  ? "bg-amber-500/15 font-semibold text-amber-500"
                  : "font-medium text-foreground/80 hover:bg-surface-hover hover:text-foreground",
              )}
            >
              <Shield className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          )}
        </nav>
      </div>
    </aside>
  );
}
