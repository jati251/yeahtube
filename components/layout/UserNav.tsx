"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, LogOut, UserCircle2, Video, Globe, Lock, Shield, Settings } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { UserNavProps } from "@/types";
import { useLogoutMutation } from "@/services/queries";
import { useAppStore } from "@/stores/appStore";
import { m, AnimatePresence } from "framer-motion";

export function UserNav({ username, isAdmin }: UserNavProps) {
  const router = useRouter();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!userMenuOpen) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
        menuTrigger.current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [userMenuOpen]);

  const logoutMutation = useLogoutMutation();
  const showPublicPosts = useAppStore((s) => s.showPublicPosts);
  const setShowPublicPosts = useAppStore((s) => s.setShowPublicPosts);
  const triggerPostsRefresh = useAppStore((s) => s.triggerPostsRefresh);

  const handleLogout = async () => {
    setShowPublicPosts(true);
    document.cookie = `show-public-posts=true; path=/; max-age=31536000; SameSite=Lax`;
    triggerPostsRefresh();

    await logoutMutation.mutateAsync();
    router.push("/");
    router.refresh();
  };

  if (!username) {
    return (
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <ThemeToggle />
        <Link
          href="/login"
          className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 sm:px-4 text-xs sm:text-sm font-semibold text-foreground hover:bg-surface-hover active:scale-95 transition-all"
        >
          <UserCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>Sign in</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
      {/* YeahTube signature gradient Upload link (full page /upload) */}
      <Link
        href="/upload"
        aria-label="Upload media"
        className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-xl brand-gradient px-3 sm:px-4 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-blue-600/25 hover:opacity-92 active:scale-95 transition-all"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Upload</span>
      </Link>

      <ThemeToggle />

      {/* Squircle User Avatar Menu (matches YeahTube logo geometry) */}
      <div className="relative">
        <button
          type="button"
          ref={menuTrigger}
          aria-label="Account menu"
          aria-expanded={userMenuOpen}
          onClick={() => setUserMenuOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-surface active:scale-95 transition-all"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl brand-gradient text-xs font-bold text-white shadow-xs">
            {username.charAt(0).toUpperCase()}
          </div>
        </button>

        <AnimatePresence>
          {userMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setUserMenuOpen(false)}
              />
              <m.div
                initial={{ opacity: 0, scale: 0.96, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -4 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 z-20 mt-2 w-60 rounded-2xl border border-line bg-background p-1.5 shadow-2xl"
              >
                {/* Account Header */}
                <div className="mb-1 flex items-center gap-3 border-b border-line px-3 py-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-on-accent">
                    {username.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      @{username}
                    </p>
                    <Link
                      href={`/user/${username}`}
                      onClick={() => setUserMenuOpen(false)}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      View your channel
                    </Link>
                  </div>
                </div>

                {/* Links */}
                <div className="space-y-0.5 py-1">
                  <Link
                    href={`/user/${username}`}
                    className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-foreground hover:bg-surface transition-colors"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Video className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
                    <span>Your Channel</span>
                  </Link>
                  <Link
                    href="/settings"
                    className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-foreground hover:bg-surface transition-colors"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Settings className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
                    <span>Settings</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-foreground hover:bg-surface transition-colors"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Shield className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
                      <span>Admin Panel</span>
                    </Link>
                  )}
                </div>

                <div className="my-1 border-t border-line" />

                {/* Public/Private Feed Toggle */}
                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showPublicPosts;
                      setShowPublicPosts(next);
                      triggerPostsRefresh();
                      document.cookie = `show-public-posts=${next}; path=/; max-age=31536000; SameSite=Lax`;
                    }}
                    className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-sm font-medium text-foreground hover:bg-surface transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      {showPublicPosts ? (
                        <Globe className="h-4 w-4 text-emerald-500 shrink-0" aria-hidden="true" />
                      ) : (
                        <Lock className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
                      )}
                      <span>Show Public</span>
                    </span>
                    <div
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                        showPublicPosts ? "bg-emerald-500" : "bg-line"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                          showPublicPosts ? "translate-x-4" : "translate-x-0.5"
                        }`}
                      />
                    </div>
                  </button>
                </div>

                <div className="my-1 border-t border-line" />

                {/* Logout */}
                <div className="pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      handleLogout();
                    }}
                    className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400 transition-colors"
                  >
                    <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </div>
              </m.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
