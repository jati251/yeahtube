"use client";

import React, { useState, Suspense } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { clsx } from "clsx";

const GlobalPlayer = dynamic(
  () => import("@/components/media/GlobalPlayer").then((mod) => mod.GlobalPlayer),
  { ssr: false },
);

interface MainShellProps {
  username?: string;
  isAdmin?: boolean;
  categories: { id: number; name: string; slug: string }[];
  children: React.ReactNode;
}

export function MainShell({ username, isAdmin, categories, children }: MainShellProps) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isShorts = pathname === "/shorts";
  const isWatch = pathname.startsWith("/watch");
  const effectiveCollapsed = isWatch ? true : sidebarCollapsed;

  return (
    <div className="min-h-dvh overflow-x-clip bg-background">
      <Suspense fallback={<div className="h-14 sm:h-16 bg-background" />}>
        <Header
          username={username}
          isAdmin={isAdmin}
          categories={categories}
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
        />
      </Suspense>

      <a
        href="#main-content"
        className="fixed left-4 top-2 z-[100] -translate-y-24 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent shadow-lg transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      {!isShorts && (
        <Suspense fallback={null}>
          <Sidebar
            collapsed={effectiveCollapsed}
            isAdmin={isAdmin}
            isAuthenticated={Boolean(username)}
            categories={categories}
          />
        </Suspense>
      )}

      <main
        id="main-content"
        className={clsx(
          "overflow-x-clip transition-[padding] duration-200",
          !isShorts && "pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] lg:pb-8",
          !isShorts && (effectiveCollapsed ? "lg:pl-[92px]" : "lg:pl-[248px]"),
        )}
      >
        {children}
      </main>

      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>

      <GlobalPlayer />
    </div>
  );
}
