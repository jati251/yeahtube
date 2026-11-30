"use client";

import React from "react";
import { formatBytes } from "@/lib/media-utils";
import { HardDrive, Film, Image as ImageIcon, Database } from "lucide-react";
import { StorageBreakdownCardProps } from "@/types";

export function StorageBreakdownCard({ stats }: StorageBreakdownCardProps) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Object Storage &amp; Database
        </h2>
        {stats.storageCapacity > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted tabular-nums">
            <span className="font-semibold text-foreground">
              {formatBytes(stats.totalMediaSize)}
            </span>
            <span>/</span>
            <span>{formatBytes(stats.storageCapacity)} Total</span>
            <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
              {stats.storageUsedPercentage}% Used
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <span>Bucket:</span>
            <span className="font-mono font-semibold text-foreground">yeahtube</span>
          </div>
        )}
      </div>

      {/* Storage Progress Bar */}
      {stats.storageCapacity > 0 && (
        <div className="rounded-2xl border border-line/80 bg-surface/70 p-4">
          <div className="flex flex-wrap items-center justify-between mb-2.5 text-xs gap-2">
            <div className="flex flex-wrap items-center gap-3.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                <span className="text-muted">
                  Videos <strong className="text-foreground tabular-nums">({formatBytes(stats.videoSize)})</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="text-muted">
                  Images <strong className="text-foreground tabular-nums">({formatBytes(stats.imageSize)})</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <span className="text-muted">
                  DB <strong className="text-foreground tabular-nums">({formatBytes(stats.databaseSize)})</strong>
                </span>
              </div>
            </div>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatBytes(stats.storageFree)} Free (
              {Math.max(0, Math.round((100 - stats.storageUsedPercentage) * 10) / 10)}%)
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-background flex">
            <div
              style={{ width: `${Math.min(100, (stats.videoSize / stats.storageCapacity) * 100)}%` }}
              className="h-full bg-blue-500 transition-all duration-500"
              title={`Videos: ${formatBytes(stats.videoSize)}`}
            />
            <div
              style={{ width: `${Math.min(100, (stats.imageSize / stats.storageCapacity) * 100)}%` }}
              className="h-full bg-emerald-500 transition-all duration-500"
              title={`Images: ${formatBytes(stats.imageSize)}`}
            />
            <div
              style={{ width: `${Math.min(100, (stats.databaseSize / stats.storageCapacity) * 100)}%` }}
              className="h-full bg-amber-500 transition-all duration-500"
              title={`Database: ${formatBytes(stats.databaseSize)}`}
            />
          </div>
        </div>
      )}

      {/* Storage Breakdown Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: "Videos Storage",
            value: formatBytes(stats.videoSize),
            caption: `${stats.videoCount} video files`,
            icon: <Film className="h-4 w-4" />,
            iconBg: "bg-blue-500/15 text-blue-500",
          },
          {
            label: "Images Storage",
            value: formatBytes(stats.imageSize),
            caption: `${stats.imageCount} image files`,
            icon: <ImageIcon className="h-4 w-4" />,
            iconBg: "bg-emerald-500/15 text-emerald-500",
          },
          {
            label: "Database Size",
            value: formatBytes(stats.databaseSize),
            caption: "PostgreSQL tables",
            icon: <Database className="h-4 w-4" />,
            iconBg: "bg-amber-500/15 text-amber-500",
          },
          {
            label: "Total Media",
            value: formatBytes(stats.totalMediaSize),
            caption: `${stats.totalMediaFiles} objects`,
            icon: <HardDrive className="h-4 w-4" />,
            iconBg: "bg-sky-500/15 text-sky-500",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="flex items-center gap-3 rounded-2xl border border-line/80 bg-surface/70 p-3.5 sm:p-4"
          >
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}>
              {card.icon}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-muted truncate">{card.label}</p>
              <p className="font-display text-base sm:text-lg font-bold tabular-nums text-foreground leading-snug truncate">
                {card.value}
              </p>
              <p className="text-[11px] text-muted truncate">{card.caption}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
