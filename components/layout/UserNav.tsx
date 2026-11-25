"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, LogOut, LogIn, Video, Globe, Lock, Shield, Settings } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { UserNavProps } from "@/types";
import { useLogoutMutation } from "@/services/queries";
import { useAppStore } from "@/stores/appStore";
import { m, AnimatePresence } from "framer-motion";

export function UserNav({ username, isAdmin, onOpenUpload }: UserNavProps) {
  const router = useRouter();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!userMenuOpen) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setUserMenuOpen(false); menuTrigger.current?.focus(); } };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [userMenuOpen]);
  const logoutMutation = useLogoutMutation();
  const showPublicPosts = useAppStore((s) => s.showPublicPosts);
  const setShowPublicPosts = useAppStore((s) => s.setShowPublicPosts);
  const triggerPostsRefresh = useAppStore((s) => s.triggerPostsRefresh);

  const handleLogout = async () => {
    // Reset feed preference to public on logout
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
        <Link href="/login">
          <Button
            variant="primary"
            size="sm"
            className="flex items-center gap-1.5"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign In</span>
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-1 sm:gap-2">
      <ThemeToggle />

      {/* Upload button */}
      <Button
        variant="primary"
        size="sm"
        onClick={onOpenUpload}
        className="flex items-center gap-1.5 px-2.5 sm:px-3 active:scale-95 transition-transform"
        aria-label="Upload"
      >
        <Upload className="h-4 w-4" />
        <span className="hidden sm:inline">Upload</span>
      </Button>

      {/* User menu */}
      <div className="relative">
        <button
          type="button"
          ref={menuTrigger}
          aria-label="Account menu"
          aria-expanded={userMenuOpen}
          onClick={() => setUserMenuOpen((prev) => !prev)}
          className="flex min-h-10 items-center gap-2 rounded-md p-2 text-sm font-medium text-foreground hover:bg-surface active:scale-95 transition-all"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-soft text-xs font-semibold text-accent">
            {username.charAt(0).toUpperCase()}
          </div>
          <span className="hidden md:inline font-semibold">{username}</span>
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
                className="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-line bg-surface p-1.5 shadow-xl"
              >
                {/* Header */}
                <div className="mb-1 border-b border-line px-3 py-2">
                  <p className="mb-1 text-[11px] font-medium leading-none text-muted">
                    Signed in as
                  </p>
                  <p className="truncate text-xs font-semibold text-foreground">
                    {username}
                  </p>
                </div>

                {/* Main Links */}
                <div className="space-y-0.5">
                  <Link
                    href={`/user/${username}`}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-background transition-colors"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Video className="h-4 w-4 text-accent shrink-0" />
                    <span>Your Channel</span>
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-background transition-colors"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Settings className="h-4 w-4 text-muted shrink-0" />
                    <span>Settings</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-background transition-colors"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Shield className="h-4 w-4 text-amber-500 shrink-0" />
                      <span>Admin Panel</span>
                    </Link>
                  )}
                </div>

                <div className="my-1 border-t border-line" />

                {/* Preferences */}
                <div className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showPublicPosts;
                      setShowPublicPosts(next);
                      triggerPostsRefresh();
                      // Sync to cookie so server can read preference on SSR (like theme)
                      document.cookie = `show-public-posts=${next}; path=/; max-age=31536000; SameSite=Lax`;
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-background transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      {showPublicPosts ? (
                        <Globe className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Lock className="h-4 w-4 text-amber-500 shrink-0" />
                      )}
                      <span>Show Public</span>
                    </span>
                    <div
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                        showPublicPosts ? "bg-emerald-500" : "bg-line"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          showPublicPosts ? "translate-x-4" : "translate-x-0.5"
                        }`}
                      />
                    </div>
                  </button>
                </div>

                <div className="my-1 border-t border-line" />

                {/* Logout */}
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      handleLogout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors"
                  >
                    <LogOut className="h-4 w-4 shrink-0" />
                    <span>Logout</span>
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
