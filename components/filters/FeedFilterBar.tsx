"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Tag, X, ChevronDown, Check } from "lucide-react";
import { SORT_OPTIONS } from "@/lib/constants";
import { TagItem } from "@/types";
import { m, AnimatePresence } from "framer-motion";

interface FeedFilterBarProps {
  mediaType: string | null;
  onMediaTypeChange: (type: string | null) => void;
  category: string | null;
  categories: { id: number; name: string; slug: string }[];
  onCategoryChange: (slug: string | null) => void;
  year: string | null;
  onYearChange: (year: string | null) => void;
  selectedTags: string[];
  tags: TagItem[];
  onTagToggle: (slug: string) => void;
  sort: string;
  onSortChange: (sort: string) => void;
  onClearAll: () => void;
}

const selectBaseClass =
  "min-h-10 sm:min-h-11 appearance-none rounded-lg border border-line bg-surface pl-3 pr-8 text-xs font-medium text-foreground hover:border-muted focus:border-accent transition-colors max-w-[160px] sm:max-w-none truncate";

export function FeedFilterBar({
  mediaType,
  category,
  categories,
  onCategoryChange,
  year,
  onYearChange,
  selectedTags,
  tags,
  onTagToggle,
  sort,
  onSortChange,
  onClearAll,
}: FeedFilterBarProps) {
  const [tagsOpen, setTagsOpen] = useState(false);
  const [tagSearch, setTagSearch] = useState("");
  const tagContainer = useRef<HTMLDivElement>(null);
  const tagTrigger = useRef<HTMLButtonElement>(null);
  const years = useMemo(
    () => Array.from({ length: 8 }, (_, i) => String(new Date().getFullYear() - i)),
    [],
  );
  const filteredTags = tags.filter((tag) =>
    tag.name.toLowerCase().includes(tagSearch.toLowerCase()),
  );
  const hasFilters = Boolean(
    mediaType || category || year || selectedTags.length || sort !== "newest",
  );

  useEffect(() => {
    if (!tagsOpen) return;
    const outside = (event: PointerEvent) => {
      if (!tagContainer.current?.contains(event.target as Node)) setTagsOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setTagsOpen(false);
        tagTrigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [tagsOpen]);

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      {categories.length > 0 && (
        <div className="relative">
          <select
            aria-label="Filter by category"
            value={category || ""}
            onChange={(event) => onCategoryChange(event.target.value || null)}
            className={selectBaseClass}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
        </div>
      )}

      <div className="relative">
        <select
          aria-label="Filter by year"
          value={year || ""}
          onChange={(event) => onYearChange(event.target.value || null)}
          className={selectBaseClass}
        >
          <option value="">Any year</option>
          {years.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>

      {tags.length > 0 && (
        <div ref={tagContainer} className="relative">
          <button
            ref={tagTrigger}
            type="button"
            aria-expanded={tagsOpen}
            aria-controls="feed-tag-filter"
            onClick={() => setTagsOpen(!tagsOpen)}
            className={`min-h-10 sm:min-h-11 inline-flex items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
              selectedTags.length
                ? "border-accent bg-accent-soft text-accent"
                : "border-line bg-surface text-foreground hover:border-muted"
            }`}
          >
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tags</span>
            {selectedTags.length > 0 && (
              <span className="rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-on-accent tabular-nums">
                {selectedTags.length}
              </span>
            )}
            <ChevronDown
              className={`h-3.5 w-3.5 text-muted transition-transform ${tagsOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence>
            {tagsOpen && (
              <m.div
                id="feed-tag-filter"
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.14 }}
                className="absolute left-0 top-full z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface p-3 shadow-2xl"
              >
                <input
                  autoFocus
                  aria-label="Search tags"
                  placeholder="Find a tag…"
                  value={tagSearch}
                  onChange={(event) => setTagSearch(event.target.value)}
                  className="mb-2 min-h-10 w-full rounded-lg border border-line bg-background px-3 text-xs text-foreground placeholder:text-muted focus:border-accent transition-colors"
                />
                <div className="max-h-56 overflow-y-auto space-y-0.5">
                  {filteredTags.length ? (
                    filteredTags.map((tag) => {
                      const active = selectedTags.includes(tag.slug);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onTagToggle(tag.slug)}
                          className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left text-xs font-medium transition-colors ${
                            active
                              ? "bg-accent-soft text-accent"
                              : "text-foreground hover:bg-surface-hover"
                          }`}
                        >
                          <span className="truncate">#{tag.name}</span>
                          {active && <Check className="h-3.5 w-3.5 shrink-0 text-accent" />}
                        </button>
                      );
                    })
                  ) : (
                    <p className="py-4 text-center text-xs text-muted">
                      No matching tags.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTagsOpen(false);
                    tagTrigger.current?.focus();
                  }}
                  className="mt-2.5 min-h-10 w-full rounded-lg bg-accent text-xs font-semibold text-on-accent hover:opacity-90 transition-opacity"
                >
                  Done
                </button>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <div className="relative">
        <select
          aria-label="Sort media"
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
          className={selectBaseClass}
        >
          {SORT_OPTIONS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex min-h-10 sm:min-h-11 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-muted hover:bg-surface hover:text-foreground transition-colors"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      )}
    </div>
  );
}
