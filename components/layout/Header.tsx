"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAppStore } from "@/stores/appStore";
import { SearchBar } from "./SearchBar";
import { UserNav } from "./UserNav";
import { HeaderProps } from "@/types";
import { m, LayoutGroup, AnimatePresence } from "framer-motion";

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
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  if (pathname === "/shorts") {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 glass-header pt-[env(safe-area-inset-top,0px)]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-3 sm:h-[68px] sm:gap-4 sm:px-6 lg:gap-7 lg:px-10">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-foreground active:scale-95 lg:hidden transition-all"
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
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
            <BrandLogo size="md" />
          </Link>

          <LayoutGroup id="desktop-navigation">
            <nav aria-label="Main navigation" className="hidden h-full items-center gap-5 lg:flex xl:gap-6">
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

          {/* Search bar (Desktop & Tablet) */}
          <SearchBar />

          {/* User Nav & Actions */}
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Mobile Search Toggle */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-foreground active:scale-95 sm:hidden transition-all"
              aria-label={mobileSearchOpen ? "Close search" : "Open search"}
              aria-expanded={mobileSearchOpen}
            >
              {mobileSearchOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Search className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <UserNav
              username={username}
              isAdmin={isAdmin}
              onOpenUpload={() => setUploadOpen(true)}
            />
          </div>
        </div>

        {/* Expandable Mobile Search Bar */}
        <AnimatePresence initial={false}>
          {mobileSearchOpen && (
            <m.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden border-t border-line/60 sm:hidden"
            >
              <div className="px-3 py-2.5">
                <SearchBar isMobile />
              </div>
            </m.div>
          )}
        </AnimatePresence>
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
