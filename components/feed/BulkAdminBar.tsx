"use client";

import React from "react";
import { BulkAdminBarProps } from "@/types";

export function BulkAdminBar({
  selectedCount,
  onCancel,
  onDelete,
  isDeleting,
}: BulkAdminBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-5 z-30 mx-auto mt-4 max-w-xl rounded-xl border border-line bg-surface/95 px-4 py-3 shadow-2xl backdrop-blur-xl animate-slide-up">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-semibold text-foreground tabular-nums">
          {selectedCount} {selectedCount === 1 ? "item" : "items"} selected
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-10 rounded-lg border border-line px-3.5 py-1.5 text-xs sm:text-sm font-medium text-muted hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            className="min-h-10 rounded-lg bg-red-600 px-4 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {isDeleting ? "Deleting…" : `Delete (${selectedCount})`}
          </button>
        </div>
      </div>
    </div>
  );
}
