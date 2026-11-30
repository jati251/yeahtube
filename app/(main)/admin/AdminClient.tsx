"use client";

import React, { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Shield, Users, FolderKanban, Activity } from "lucide-react";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { UserManager } from "@/components/admin/UserManager";
import { SystemMetrics } from "@/components/admin/SystemMetrics";
import { AdminClientProps } from "@/types/admin";
import { useAppStore } from "@/stores/appStore";
import { m, AnimatePresence } from "framer-motion";
import { clsx } from "clsx";

const TABS = [
  { id: "users", label: "Users", icon: Users },
  { id: "categories", label: "Categories", icon: FolderKanban },
  { id: "system", label: "System & Telemetry", icon: Activity },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AdminClient({
  currentUserId,
  users,
  categories = [],
  stats,
}: AdminClientProps) {
  const searchParams = useSearchParams();
  const urlTab = searchParams.get("tab") as TabId | null;

  const adminActiveTab = useAppStore((s) => s.adminActiveTab);
  const setAdminActiveTab = useAppStore((s) => s.setAdminActiveTab);

  const activeTab: TabId =
    urlTab && (urlTab === "users" || urlTab === "categories" || urlTab === "system")
      ? urlTab
      : adminActiveTab || "users";

  useEffect(() => {
    if (urlTab && urlTab !== adminActiveTab) {
      setAdminActiveTab(urlTab);
    }
  }, [urlTab, adminActiveTab, setAdminActiveTab]);

  const handleTabChange = (tabId: TabId) => {
    setAdminActiveTab(tabId);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tabId);
      window.history.replaceState(null, "", url.toString());
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3.5 py-5 sm:px-6 sm:py-7 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl brand-gradient text-white shadow-md shadow-blue-600/20">
            <Shield className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
              Admin Control Center
            </h1>
            <p className="text-xs sm:text-sm text-muted">
              Manage users, categories, storage, and transcode telemetry
            </p>
          </div>
        </div>

        {/* Pill Tabs */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-line/80 bg-surface p-1 scrollbar-none"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabChange(tab.id)}
                className={clsx(
                  "flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap",
                  active
                    ? "brand-gradient text-white shadow-sm shadow-blue-600/20"
                    : "text-muted hover:bg-surface-hover hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Content */}
      <AnimatePresence mode="wait">
        <m.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
        >
          {activeTab === "users" && (
            <UserManager initialUsers={users} currentUserId={currentUserId} />
          )}
          {activeTab === "categories" && (
            <CategoryManager initialCategories={categories} />
          )}
          {activeTab === "system" && (
            <SystemMetrics initialStats={stats} isActive={activeTab === "system"} />
          )}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
