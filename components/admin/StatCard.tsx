"use client";

import React from "react";
import { StatCardProps } from "@/types";
import { STAT_COLOR_MAP } from "@/constants";

export function StatCard({ icon, label, value, color }: StatCardProps) {
  const colorClass = STAT_COLOR_MAP[color] || STAT_COLOR_MAP.blue;
  return (
    <div className="rounded-2xl border border-line/80 bg-surface/70 p-3.5 sm:p-4 hover:border-accent/40 transition-colors">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClass}`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted">{label}</p>
          <p className="truncate font-display text-lg sm:text-xl font-bold tabular-nums text-foreground">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}
