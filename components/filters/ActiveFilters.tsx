"use client";

import React from "react";
import { X } from "lucide-react";
import { ActiveFiltersProps } from "@/types";

export function ActiveFilters({
  mediaType,
  selectedTags,
  searchQuery,
  category,
  year,
  sort,
  onRemoveMediaType,
  onRemoveTag,
  onRemoveSearch,
  onRemoveCategory,
  onRemoveYear,
  onClearAll,
}: ActiveFiltersProps) {
  const hasFilters = mediaType || selectedTags.length > 0 || searchQuery || category || year;

  if (!hasFilters) return null;

  const badgeClass =
    "inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface pl-2.5 pr-1.5 py-1 text-xs font-medium text-foreground";
  const closeBtnClass =
    "flex h-5 w-5 items-center justify-center rounded text-muted hover:bg-surface-hover hover:text-foreground transition-colors";

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 animate-fade-in">
      <span className="text-xs font-medium text-muted mr-0.5">Active:</span>

      {searchQuery && (
        <span className={badgeClass}>
          <span>&ldquo;{searchQuery}&rdquo;</span>
          <button
            type="button"
            onClick={onRemoveSearch}
            className={closeBtnClass}
            aria-label="Remove search filter"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      )}

      {mediaType && (
        <span className={badgeClass}>
          <span>
            {mediaType === "image"
              ? "Photos"
              : mediaType === "playlist"
              ? "Playlists"
              : "Videos"}
          </span>
          <button
            type="button"
            onClick={onRemoveMediaType}
            className={closeBtnClass}
            aria-label="Remove media type filter"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      )}

      {category && (
        <span className={badgeClass}>
          <span>Category: {category}</span>
          <button
            type="button"
            onClick={onRemoveCategory}
            className={closeBtnClass}
            aria-label="Remove category filter"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      )}

      {year && (
        <span className={badgeClass}>
          <span>Year: {year}</span>
          <button
            type="button"
            onClick={onRemoveYear}
            className={closeBtnClass}
            aria-label="Remove year filter"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      )}

      {selectedTags.map((slug) => (
        <span key={slug} className={badgeClass}>
          <span>#{slug}</span>
          <button
            type="button"
            onClick={() => onRemoveTag(slug)}
            className={closeBtnClass}
            aria-label={`Remove tag #${slug}`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      ))}

      {sort !== "newest" && (
        <span className="inline-flex items-center rounded-lg border border-line/70 bg-background px-2.5 py-1 text-xs font-medium text-muted">
          Sorted: {sort.replace("-", " ")}
        </span>
      )}

      <button
        type="button"
        onClick={onClearAll}
        className="rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400 transition-colors"
      >
        Clear all
      </button>
    </div>
  );
}
