"use client";

import React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { clsx } from "clsx";
import { PaginationControlsProps } from "@/types";

function buildPages(page: number, totalPages: number, maxVisible: number): (number | "ellipsis")[] {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis")[] = [];
  const half = Math.floor((maxVisible - 2) / 2);

  let start = Math.max(2, page - half);
  let end = Math.min(totalPages - 1, page + half);

  if (page - half <= 1) {
    end = Math.min(totalPages - 1, maxVisible - 2);
  }
  if (page + half >= totalPages) {
    start = Math.max(2, totalPages - maxVisible + 3);
  }

  pages.push(1);
  if (start > 2) pages.push("ellipsis");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages - 1) pages.push("ellipsis");
  pages.push(totalPages);

  return pages;
}

function renderPages(
  pgs: (number | "ellipsis")[],
  page: number,
  loading: boolean | undefined,
  onPage: ((p: number) => void) | undefined,
  baseClass: string,
  activeClass: string,
  inactiveClass: string,
) {
  return pgs.map((p, i) =>
    p === "ellipsis" ? (
      <span
        key={`e-${i}`}
        aria-hidden="true"
        className="w-6 text-center text-xs text-muted select-none"
      >
        …
      </span>
    ) : (
      <button
        key={`p-${p}`}
        type="button"
        onClick={() => onPage?.(p)}
        disabled={loading}
        aria-label={`Page ${p}`}
        aria-current={p === page ? "page" : undefined}
        className={clsx(
          baseClass,
          p === page ? activeClass : inactiveClass,
          loading && "cursor-not-allowed opacity-50",
        )}
      >
        {p}
      </button>
    ),
  );
}

export const PaginationControls = React.memo(function PaginationControls({
  page,
  totalPages,
  total,
  loading,
  onNext,
  onPrev,
  onFirst,
  onLast,
  onPage,
  className = "",
  compact = false,
}: PaginationControlsProps) {
  if (totalPages <= 1 && total <= 0) return null;

  const isFirst = page <= 1;
  const isLast = page >= totalPages;

  const mobilePages = buildPages(page, totalPages, 5);
  const desktopPages = buildPages(page, totalPages, compact ? 5 : 7);

  const btn =
    "inline-flex items-center justify-center rounded-lg border text-xs font-medium transition-colors disabled:cursor-not-allowed active:scale-95";
  const inact =
    "border-line bg-surface text-foreground hover:bg-surface-hover hover:border-muted";
  const dis =
    "border-line/60 bg-background text-muted/40";

  const pgBase =
    "inline-flex items-center justify-center rounded-lg text-xs font-medium tabular-nums transition-colors active:scale-95";
  const pgAct =
    "border border-accent bg-accent text-on-accent font-semibold";
  const pgInact =
    "border border-transparent text-muted hover:bg-surface hover:text-foreground";

  if (compact) {
    return (
      <nav
        aria-label="Pagination"
        className={clsx("flex max-w-full items-center gap-1 overflow-x-auto scrollbar-none", className)}
      >
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst || loading}
          className={clsx(btn, "h-9 w-9", isFirst || loading ? dis : inact)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="px-2 text-xs font-medium tabular-nums text-muted sm:hidden">
          {page} / {totalPages}
        </span>

        <div className="hidden sm:flex items-center gap-1">
          {renderPages(desktopPages, page, loading, onPage, clsx(pgBase, "h-9 min-w-9 px-2"), pgAct, pgInact)}
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={isLast || loading}
          className={clsx(btn, "h-9 w-9", isLast || loading ? dis : inact)}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    );
  }

  return (
    <nav aria-label="Pagination" className={clsx("my-8 flex flex-col items-center gap-2.5", className)}>
      <p className="text-xs font-medium tabular-nums text-muted">
        Page {page} of {totalPages}
      </p>

      {/* Mobile */}
      <div className="flex flex-wrap justify-center items-center gap-1.5 sm:hidden">
        <button
          type="button"
          onClick={onFirst}
          disabled={isFirst || loading}
          className={clsx(btn, "h-10 w-10", isFirst || loading ? dis : inact)}
          aria-label="First page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst || loading}
          className={clsx(btn, "h-10 w-10", isFirst || loading ? dis : inact)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {renderPages(mobilePages, page, loading, onPage, clsx(pgBase, "h-10 min-w-10 px-2"), pgAct, pgInact)}
        <button
          type="button"
          onClick={onNext}
          disabled={isLast || loading}
          className={clsx(btn, "h-10 w-10", isLast || loading ? dis : inact)}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onLast}
          disabled={isLast || loading}
          className={clsx(btn, "h-10 w-10", isLast || loading ? dis : inact)}
          aria-label="Last page"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      </div>

      {/* Desktop */}
      <div className="hidden sm:flex flex-wrap justify-center items-center gap-1.5">
        <button
          type="button"
          onClick={onFirst}
          disabled={isFirst || loading}
          className={clsx(btn, "h-9 w-9", isFirst || loading ? dis : inact)}
          aria-label="First page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst || loading}
          className={clsx(btn, "h-9 px-3 gap-1", isFirst || loading ? dis : inact)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Prev</span>
        </button>
        {renderPages(desktopPages, page, loading, onPage, clsx(pgBase, "h-9 min-w-9 px-2.5 text-sm"), pgAct, pgInact)}
        <button
          type="button"
          onClick={onNext}
          disabled={isLast || loading}
          className={clsx(btn, "h-9 px-3 gap-1", isLast || loading ? dis : inact)}
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onLast}
          disabled={isLast || loading}
          className={clsx(btn, "h-9 w-9", isLast || loading ? dis : inact)}
          aria-label="Last page"
        >
          <ChevronsRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
});
