"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import {
  Server,
  FileText,
  Users,
  Film,
  MessageCircle,
  Heart,
  Tag,
  ListVideo,
  RefreshCw,
} from "lucide-react";
import { SystemMetricsProps } from "@/types";
import { StatCard } from "./StatCard";
import { InfrastructureGrid } from "./InfrastructureGrid";
import { StorageBreakdownCard } from "./StorageBreakdownCard";
import { TopVideosGrid } from "./TopVideosGrid";
import { useAdminStatsQuery } from "@/services/queries";

export function SystemMetrics({ initialStats }: SystemMetricsProps) {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const handleVisibility = () => {
      setIsActive(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const {
    data: stats = initialStats,
    isFetching: isRefreshingStats,
    refetch: fetchLiveStats,
  } = useAdminStatsQuery(initialStats, autoRefresh, isActive);

  if (!stats) {
    return (
      <div className="rounded-2xl border border-line/80 bg-surface/60 p-8 text-center text-sm text-muted">
        System telemetry is currently unavailable.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Telemetry Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line/80 bg-surface/70 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
            <Server className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-foreground">
              System Metrics &amp; Telemetry
            </h2>
            <p className="text-xs text-muted">
              Real-time infrastructure health, storage, and media statistics
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`min-h-9 rounded-xl px-3 text-xs font-semibold transition-colors ${
              autoRefresh
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-surface-hover text-muted hover:text-foreground"
            }`}
          >
            {autoRefresh ? "Live (4s)" : "Paused"}
          </button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => fetchLiveStats()}
            disabled={isRefreshingStats}
            className="min-h-9 rounded-xl gap-1.5 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshingStats ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Infrastructure Health + Queue/Quality (Full Width — never squished!) */}
      <InfrastructureGrid stats={stats} />

      {/* Storage Breakdown (Full Width) */}
      <StorageBreakdownCard stats={stats} />

      {/* Global Activity & Content Overview */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Activity &amp; Entity Overview
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {[
            { icon: <FileText className="h-5 w-5" />, label: "Total Posts", value: stats.totalPosts.toLocaleString(), color: "blue" },
            { icon: <Users className="h-5 w-5" />, label: "Registered Users", value: stats.totalUsers.toLocaleString(), color: "indigo" },
            { icon: <Film className="h-5 w-5" />, label: "Media Files", value: stats.totalMediaFiles.toLocaleString(), color: "violet" },
            { icon: <Heart className="h-5 w-5" />, label: "Total Likes", value: stats.totalLikes.toLocaleString(), color: "red" },
            { icon: <MessageCircle className="h-5 w-5" />, label: "Comments", value: stats.totalComments.toLocaleString(), color: "amber" },
            { icon: <Tag className="h-5 w-5" />, label: "Active Tags", value: stats.totalTags.toLocaleString(), color: "teal" },
            { icon: <ListVideo className="h-5 w-5" />, label: "Playlists", value: stats.totalPlaylists.toLocaleString(), color: "orange" },
          ].map((item) => (
            <StatCard
              key={item.label}
              icon={item.icon}
              label={item.label}
              value={item.value}
              color={item.color}
            />
          ))}
        </div>
      </section>

      {/* Top 10 Largest Videos */}
      <TopVideosGrid videos={stats.largestFiles} />
    </div>
  );
}
