"use client";

import React from "react";
import { Server, Film } from "lucide-react";
import { InfrastructureGridProps } from "@/types";

export function InfrastructureGrid({ stats }: InfrastructureGridProps) {
  const allOnline = stats.services?.every((s) => s.status === "online") ?? true;

  return (
    <div className="space-y-4">
      {/* 1. Infrastructure Services Health */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Infrastructure Health &amp; Services
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              allOnline ? "text-emerald-600 dark:text-emerald-400" : "text-amber-500"
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  allOnline ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  allOnline ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
            </span>
            {allOnline ? "All Systems Operational" : "Degraded Service Detected"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.services?.map((svc, i) => (
            <div
              key={`${svc.name}-${i}`}
              className="flex flex-col justify-between rounded-2xl border border-line/80 bg-surface/70 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <p className="text-sm font-bold text-foreground truncate">{svc.name}</p>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold shrink-0 ${
                      svc.status === "online"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-red-500/15 text-red-600 dark:text-red-400"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        svc.status === "online" ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    <span className="capitalize">{svc.status}</span>
                  </span>
                </div>
                <p className="text-xs text-muted truncate">{svc.info}</p>
              </div>
              {typeof svc.latencyMs !== "undefined" && svc.latencyMs > 0 && (
                <div className="mt-3 pt-2 border-t border-line/70 flex items-center justify-between text-xs">
                  <span className="text-muted">Latency</span>
                  <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {svc.latencyMs}ms
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Transcode Queue & Content Quality */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Live BullMQ Queue Monitor */}
        <div className="rounded-2xl border border-line/80 bg-surface/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Server className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-foreground">
                  Transcode Engine (BullMQ)
                </h3>
                <p className="text-xs text-muted">AV1 / NVENC · Sharp WebP</p>
              </div>
            </div>
            <span className="rounded-lg bg-background px-2.5 py-1 font-mono text-[11px] font-medium text-accent border border-line/70">
              yeahtube-transcode
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            {[
              { label: "Waiting", value: stats.queueStats?.waiting ?? 0, color: "text-amber-500" },
              { label: "Active", value: stats.queueStats?.active ?? 0, color: "text-accent" },
              { label: "Done", value: stats.queueStats?.completed ?? 0, color: "text-emerald-500" },
              { label: "Failed", value: stats.queueStats?.failed ?? 0, color: "text-red-500" },
            ].map((q) => (
              <div key={q.label} className="rounded-xl bg-background/80 border border-line/60 py-2.5 px-2">
                <p className={`font-display text-lg font-bold tabular-nums ${q.color}`}>
                  {q.value}
                </p>
                <p className="text-[10px] uppercase font-semibold tracking-wider text-muted mt-0.5">
                  {q.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Video Library Playtime & Quality */}
        <div className="rounded-2xl border border-line/80 bg-surface/70 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
                <Film className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-foreground">
                  Video Content &amp; Quality
                </h3>
                <p className="text-xs text-muted tabular-nums">
                  Total playtime: {Math.floor(stats.totalDuration / 3600)}h{" "}
                  {Math.floor((stats.totalDuration % 3600) / 60)}m
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: "HD / 1080p+", value: stats.hdCount, color: "text-sky-500" },
              { label: "SD / 480p", value: stats.sdCount, color: "text-foreground" },
              { label: "Pending", value: stats.unprocessedCount, color: "text-muted" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-background/80 border border-line/60 py-2.5 px-2">
                <p className={`font-display text-lg font-bold tabular-nums ${item.color}`}>
                  {item.value}
                </p>
                <p className="text-[10px] uppercase font-semibold tracking-wider text-muted mt-0.5">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
