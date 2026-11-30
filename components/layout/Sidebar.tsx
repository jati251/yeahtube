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
  categories?: { id: number; name: string; slug: string }[];
  onOpenUpload?: () => void;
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
  categories = [],
  onOpenUpload,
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
        className="fixed left-0 top-14 sm:top-16 bottom-0 z-30 hidden w-[72px] flex-col items-center gap-1 overflow-y-auto bg-background px-1.5 py-3 scrollbar-none lg:flex"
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
                "flex w-full flex-col items-center justify-center gap-1 rounded-xl py-3 px-1 text-[10px] font-medium transition-colors",
                active
                  ? "bg-surface text-foreground font-semibold"
                  : "text-muted hover:bg-surface hover:text-foreground",
              )}
            >
              <Icon className={clsx("h-5 w-5", active && "text-accent")} aria-hidden="true" />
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
      className="fixed left-0 top-14 sm:top-16 bottom-0 z-30 hidden w-[224px] flex-col overflow-y-auto bg-background px-3 py-3 scrollbar-none lg:flex"
    >
      {/* Primary Section */}
      <nav aria-label="Primary" className="space-y-0.5">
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
                "flex min-h-10 items-center gap-4 rounded-xl px-3 text-sm transition-colors",
                active
                  ? "bg-surface font-semibold text-foreground"
                  : "font-medium text-foreground/85 hover:bg-surface",
              )}
            >
              <Icon className={clsx("h-5 w-5 shrink-0", active ? "text-accent" : "text-foreground/80")} aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="my-3 border-t border-line" />

      {/* You Section */}
      <div className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
        You
      </div>
      <nav aria-label="Your library" className="space-y-0.5">
        {YOU_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.href, false, "matchPrefix" in item ? item.matchPrefix : false);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex min-h-10 items-center gap-4 rounded-xl px-3 text-sm transition-colors",
                active
                  ? "bg-surface font-semibold text-foreground"
                  : "font-medium text-foreground/85 hover:bg-surface",
              )}
            >
              <Icon className={clsx("h-5 w-5 shrink-0", active ? "text-accent" : "text-foreground/80")} aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        {onOpenUpload && (
          <button
            type="button"
            onClick={onOpenUpload}
            className="flex min-h-10 w-full items-center gap-4 rounded-xl px-3 text-sm font-medium text-foreground/85 hover:bg-surface transition-colors text-left"
          >
            <Upload className="h-5 w-5 shrink-0 text-foreground/80" aria-hidden="true" />
            <span className="truncate">Upload</span>
          </button>
        )}
      </nav>

      {/* Explore Categories */}
      {categories.length > 0 && (
        <>
          <div className="my-3 border-t border-line" />
          <div className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
            Explore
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
                    "flex min-h-9 items-center gap-4 rounded-xl px-3 text-sm transition-colors",
                    active
                      ? "bg-surface font-semibold text-foreground"
                      : "font-medium text-foreground/80 hover:bg-surface",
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
        <div className="mb-3 border-t border-line" />
        <nav aria-label="Settings" className="space-y-0.5">
          <Link
            href="/settings"
            aria-current={pathname.startsWith("/settings") ? "page" : undefined}
            className={clsx(
              "flex min-h-10 items-center gap-4 rounded-xl px-3 text-sm transition-colors",
              pathname.startsWith("/settings")
                ? "bg-surface font-semibold text-foreground"
                : "font-medium text-foreground/80 hover:bg-surface",
            )}
          >
            <Settings className="h-5 w-5 shrink-0 text-foreground/80" aria-hidden="true" />
            <span>Settings</span>
          </Link>

          {isAdmin && (
            <Link
              href="/admin"
              aria-current={pathname.startsWith("/admin") ? "page" : undefined}
              className={clsx(
                "flex min-h-10 items-center gap-4 rounded-xl px-3 text-sm transition-colors",
                pathname.startsWith("/admin")
                  ? "bg-surface font-semibold text-foreground"
                  : "font-medium text-foreground/80 hover:bg-surface",
              )}
            >
              <Shield className="h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          )}
        </nav>
      </div>
    </aside>
  );
}
