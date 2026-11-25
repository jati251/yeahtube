"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAppStore } from "@/stores/appStore";
import { SearchBar } from "./SearchBar";
import { UserNav } from "./UserNav";
import { HeaderProps } from "@/types";
import { m, LayoutGroup } from "framer-motion";

const MobileDrawer = dynamic(
  () => import("./MobileDrawer").then((mod) => mod.MobileDrawer),
  { ssr: false },
);

const HeaderUpload = dynamic(
  () => import("@/components/upload/HeaderUpload").then((mod) => mod.HeaderUpload),
  { ssr: false },
);

const DESKTOP_NAV_ITEMS = [
  { href: "/", label: "Browse" },
  { href: "/shorts", label: "Shorts" },
  { href: "/trending", label: "Trending" },
  { href: "/playlists", label: "Library" },
  { href: "/history", label: "History" },
] as const;

export function Header({ username, isAdmin, categories = [] }: HeaderProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  if (pathname === "/shorts") {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-50 glass-header">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center gap-3 px-4 sm:h-[72px] sm:px-6 lg:gap-8 lg:px-10">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-10 items-center gap-1.5 rounded-md px-2 text-muted hover:bg-surface hover:text-foreground active:scale-95 lg:hidden transition-all"
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
          >
            <Menu className="h-5 w-5" />
            <span className="text-xs sm:hidden">Menu</span>
          </button>

          {/* Logo */}
          <Link
            href="/"
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                useAppStore.getState().triggerFeedReset();
              }
            }}
            className="flex shrink-0 items-center"
            aria-label="YeahTube home"
          >
            <BrandLogo size="md" iconOnlyOnMobile />
          </Link>

          <LayoutGroup id="desktop-navigation">
            <nav aria-label="Main navigation" className="hidden h-full items-center gap-6 xl:flex">
              {DESKTOP_NAV_ITEMS.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex h-full items-center text-[13px] font-medium transition-colors ${
                      active ? "text-foreground" : "text-muted hover:text-foreground"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <m.span
                        layoutId="active-navigation"
                        className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent"
                        transition={{ type: "spring", stiffness: 420, damping: 35 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </LayoutGroup>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
            className="hidden h-10 items-center gap-2 rounded-md px-2.5 text-sm text-muted hover:bg-surface hover:text-foreground lg:flex xl:hidden transition-colors"
          >
            <Menu className="h-4 w-4" /> Menu
          </button>

          {/* Search bar (Desktop) */}
          <SearchBar />

          {/* User Nav & Actions */}
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <UserNav
              username={username}
              isAdmin={isAdmin}
              onOpenUpload={() => setUploadOpen(true)}
            />
          </div>
        </div>

        {/* Mobile Search Bar */}
        <SearchBar isMobile />
      </header>

      {/* Mobile Navigation Drawer (lazy loaded on demand) */}
      {mobileMenuOpen && (
        <MobileDrawer
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          isAdmin={isAdmin}
        />
      )}

      {/* Upload modal (lazy loaded on demand) */}
      {uploadOpen && (
        <HeaderUpload
          isOpen={uploadOpen}
          onClose={() => setUploadOpen(false)}
          categories={categories}
        />
      )}
    </>
  );
}
