"use client";

import React from "react";
import { MediaCard } from "@/components/media/MediaCard";
import { MediaListItem } from "@/components/media/MediaListItem";
import { MediaCardSkeleton, MediaListItemSkeleton } from "@/components/ui/Skeleton";
import { FeedPostsDisplayProps } from "@/types";
import { AnimatePresence, m } from "framer-motion";
import { Film } from "lucide-react";

export function FeedPostsDisplay({
  posts,
  loading,
  viewMode,
  isAdmin = false,
  selectMode = false,
  selectedIds,
  onToggleSelect,
  onDelete,
  onEdit,
  deletingId,
  onClearFilters,
}: FeedPostsDisplayProps) {
  if (loading && posts.length === 0) {
    return viewMode === "grid" ? (
      <div
        role="status"
        aria-label="Loading media"
        className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-7 lg:grid-cols-3 2xl:grid-cols-4 animate-pulse"
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <MediaCardSkeleton key={i} />
        ))}
      </div>
    ) : (
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <MediaListItemSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-surface/60 px-4 py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface text-muted">
          <Film className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="font-display text-base font-bold text-foreground">
          No videos or media found
        </p>
        <p className="mt-1 max-w-sm text-sm text-muted">
          Try a different search term or reset your active filters.
        </p>
        {onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-5 min-h-10 rounded-full bg-foreground px-5 text-xs font-semibold text-background hover:opacity-90 active:scale-95 transition-all"
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      aria-busy={loading}
      className={`transition-opacity duration-200 ease-out ${
        loading ? "opacity-50 pointer-events-none" : "opacity-100"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {viewMode === "grid" ? (
          <m.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-7 lg:grid-cols-3 2xl:grid-cols-4"
          >
            {posts.map((post, index) => (
              <MediaCard
                key={post.id}
                post={post}
                isAdmin={isAdmin}
                selectMode={selectMode}
                selected={selectedIds.has(post.id)}
                onToggleSelect={onToggleSelect}
                onDelete={onDelete}
                onEdit={onEdit}
                deleting={deletingId === post.id}
                priority={index < 2}
                deferRender={index >= 8}
              />
            ))}
          </m.div>
        ) : (
          <m.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="space-y-0"
          >
            {posts.map((post) => (
              <MediaListItem
                key={post.id}
                post={post}
                isAdmin={isAdmin}
                selectMode={selectMode}
                selected={selectedIds.has(post.id)}
                onToggleSelect={onToggleSelect}
                onDelete={onDelete}
                onEdit={onEdit}
                deleting={deletingId === post.id}
              />
            ))}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
