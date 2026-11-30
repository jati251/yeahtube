"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Menu, Search, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAppStore } from "@/stores/appStore";
import { SearchBar } from "./SearchBar";
import { UserNav } from "./UserNav";
import { HeaderProps } from "@/types";
import { AnimatePresence, m } from "framer-motion";

const MobileDrawer = dynamic(
  () => import("./MobileDrawer").then((mod) => mod.MobileDrawer),
  { ssr: false },
);

const HeaderUpload = dynamic(
  () => import("@/components/upload/HeaderUpload").then((mod) => mod.HeaderUpload),
  { ssr: false },
);

interface ExtendedHeaderProps extends HeaderProps {
  onToggleSidebar?: () => void;
  onOpenUpload?: () => void;
}

export function Header({
  username,
  isAdmin,
  categories = [],
  onToggleSidebar,
  onOpenUpload,
}: ExtendedHeaderProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [localUploadOpen, setLocalUploadOpen] = useState(false);

  if (pathname === "/shorts") {
    return null;
  }

  const handleUploadClick = () => {
    if (onOpenUpload) {
      onOpenUpload();
    } else {
      setLocalUploadOpen(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 glass-header pt-[env(safe-area-inset-top,0px)]">
        <div className="relative flex h-14 sm:h-16 items-center justify-between gap-2 px-2.5 sm:px-4">
          {/* Left Zone: Menu toggle + BrandLogo */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Mobile drawer toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-surface active:scale-95 lg:hidden transition-colors"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Desktop sidebar toggle */}
            {onToggleSidebar && (
              <button
                type="button"
                onClick={onToggleSidebar}
                className="hidden h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-surface active:scale-95 lg:flex transition-colors"
                aria-label="Toggle sidebar"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <Link
              href="/"
              onClick={(e) => {
                if (pathname === "/") {
                  e.preventDefault();
                  useAppStore.getState().triggerFeedReset();
                }
              }}
              className="flex shrink-0 items-center px-1"
              aria-label="YeahTube home"
            >
              <BrandLogo size="md" />
            </Link>
          </div>

          {/* Center Zone: YouTube-style Pill Search Bar (Desktop & Tablet) */}
          <div className="hidden flex-1 justify-center px-4 sm:flex">
            <SearchBar />
          </div>

          {/* Right Zone: Search toggle (Mobile) + Create + Theme + User */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setMobileSearchOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-surface active:scale-95 sm:hidden transition-colors"
              aria-label="Search"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <UserNav
              username={username}
              isAdmin={isAdmin}
              onOpenUpload={handleUploadClick}
            />
          </div>

          {/* Mobile Full-Width Search Overlay */}
          <AnimatePresence>
            {mobileSearchOpen && (
              <m.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-0 z-50 flex items-center gap-2 bg-background px-2.5 sm:hidden"
              >
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen(false)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-surface transition-colors"
                  aria-label="Close search"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <div className="flex-1 min-w-0">
                  <SearchBar isMobile />
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <MobileDrawer
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          isAdmin={isAdmin}
        />
      )}

      {/* Fallback local upload modal if Header is used standalone */}
      {!onOpenUpload && localUploadOpen && (
        <HeaderUpload
          isOpen={localUploadOpen}
          onClose={() => setLocalUploadOpen(false)}
          categories={categories}
        />
      )}
    </>
  );
}
