"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { SlidersHorizontal } from "lucide-react";
import { useFeedFilters } from "@/hooks/useFeedFilters";
import { ActiveFilters } from "@/components/filters/ActiveFilters";
import { PaginationControls } from "@/components/ui/PaginationControls";
import { useToast } from "@/components/ui/Toast";
import { FeedClientProps } from "@/types/feed";
import { usePaginatedPosts } from "@/hooks/usePaginatedPosts";
import { usePostSelection } from "@/hooks/usePostSelection";
import { useAppStore } from "@/stores/appStore";
import { FeedHeader } from "@/components/feed/FeedHeader";
import { FeedFilterBar } from "@/components/filters/FeedFilterBar";
import { FeedPostsDisplay } from "@/components/feed/FeedPostsDisplay";
import { BulkAdminBar } from "@/components/feed/BulkAdminBar";
import { PlaylistCard } from "@/components/media/PlaylistCard";
import { usePublicPlaylistsQuery } from "@/services/queries";
import type { EditablePost } from "@/types";
import { AnimatePresence, m } from "framer-motion";
import { clsx } from "clsx";

const EditPostModal = dynamic(
  () => import("@/components/media/EditPostModal").then((m) => m.EditPostModal),
  { ssr: false },
);

const ConfirmModal = dynamic(
  () => import("@/components/ui/ConfirmModal").then((m) => m.ConfirmModal),
  { ssr: false },
);

export function FeedClient({
  isAdmin,
  initialPosts,
  initialTotal,
  initialPage,
  initialSort,
  tags,
  categories,
  disableFilters = false,
  disablePagination = false,
  disableFiltersAndPagination = false,
}: FeedClientProps) {
  const isFiltersDisabled = Boolean(disableFilters || disableFiltersAndPagination);
  const isPaginationDisabled = Boolean(disablePagination || disableFiltersAndPagination);
  const { addToast } = useToast();

  const setFeedScrollY = useAppStore((s) => s.setFeedScrollY);
  const viewMode = useAppStore((s) => s.feedViewMode);
  const setViewMode = useAppStore((s) => s.setFeedViewMode);

  const [filtersPanelOpen, setFiltersPanelOpen] = useState(false);

  const {
    activeMediaType,
    setActiveMediaType,
    activeTags,
    setActiveTags,
    activeSearchQuery,
    setActiveSearchQuery,
    activeSort,
    setActiveSort,
    activeCategory,
    setActiveCategory,
    activeYear,
    setActiveYear,
    goToPageRef,
    syncUrl,
  } = useFeedFilters({ initialSort });

  const showPublicPosts = useAppStore((s) => s.showPublicPosts);
  const [editingPost, setEditingPost] = useState<EditablePost | null>(null);

  const [resolvedInitialPage] = useState(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const urlPage = parseInt(sp.get("page") || "", 10);
      if (!isNaN(urlPage) && urlPage > 0) {
        return urlPage;
      }
    }
    return initialPage;
  });

  const { posts, setPosts, loading, page, total, totalPages, goToPage, isError, refetch } =
    usePaginatedPosts({
      initialPosts,
      initialTotal,
      initialPage: resolvedInitialPage,
      fetchParams: {
        type: activeMediaType,
        tags: activeTags.join(",") || null,
        q: activeSearchQuery || null,
        sort: activeSort,
        category: activeCategory,
        year: activeYear,
        channel: showPublicPosts ? null : "private",
      },
      autoFetch: !isFiltersDisabled && activeMediaType !== "playlist",
    });

  const isPlaylistMode = activeMediaType === "playlist";
  const {
    data: publicPlaylistsData,
    isLoading: loadingPlaylists,
    isError: playlistsError,
    refetch: refetchPlaylists,
  } = usePublicPlaylistsQuery({
    q: activeSearchQuery || "",
    sort: activeSort === "views" ? "popular" : "recent",
    enabled: isPlaylistMode,
  });
  const publicPlaylists = publicPlaylistsData?.playlists || [];

  // Capture saved scroll position ONCE on mount so user scrolling never triggers back-nav restore
  const initialSavedScrollYRef = useRef<number | null>(null);
  const scrollRestoredRef = useRef(false);
  const scrollDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (initialSavedScrollYRef.current === null) {
      initialSavedScrollYRef.current = useAppStore.getState().feedScrollY;
    }
    if (!scrollRestoredRef.current && posts.length > 0 && !loading) {
      scrollRestoredRef.current = true;
      const savedY = initialSavedScrollYRef.current;
      if (savedY > 0 && window.scrollY < 40) {
        const timer = setTimeout(() => {
          window.scrollTo({ top: savedY, behavior: "instant" });
        }, 50);
        return () => clearTimeout(timer);
      }
    }
  }, [posts.length, loading]);

  // Track scroll position (debounced)
  useEffect(() => {
    const handleScroll = () => {
      if (scrollDebounceRef.current) clearTimeout(scrollDebounceRef.current);
      scrollDebounceRef.current = setTimeout(() => {
        setFeedScrollY(window.scrollY);
      }, 150);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollDebounceRef.current) clearTimeout(scrollDebounceRef.current);
    };
  }, [setFeedScrollY]);

  useEffect(() => {
    goToPageRef.current = goToPage;
  }, [goToPage, goToPageRef]);

  useEffect(() => {
    if (isFiltersDisabled && isPaginationDisabled) return;
    syncUrl(page);
  }, [
    activeMediaType,
    activeTags,
    activeSearchQuery,
    activeSort,
    activeCategory,
    activeYear,
    page,
    syncUrl,
    isFiltersDisabled,
    isPaginationDisabled,
  ]);

  const handleTagToggle = (slug: string) => {
    setActiveTags((prev) =>
      prev.includes(slug) ? prev.filter((t) => t !== slug) : [...prev, slug],
    );
    goToPage(1);
  };

  const navigateToPage = (targetPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, targetPage));
    scrollRestoredRef.current = true;
    if (scrollDebounceRef.current) {
      clearTimeout(scrollDebounceRef.current);
      scrollDebounceRef.current = null;
    }
    setFeedScrollY(0);
    goToPage(clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNextPage = () => {
    if (page < totalPages) navigateToPage(page + 1);
  };

  const handlePrevPage = () => {
    if (page > 1) navigateToPage(page - 1);
  };

  const handleFirstPage = () => {
    if (page > 1) navigateToPage(1);
  };

  const handleLastPage = () => {
    if (page < totalPages) navigateToPage(totalPages);
  };

  const clearAll = () => {
    setActiveMediaType(null);
    setActiveTags([]);
    setActiveSearchQuery("");
    setActiveSort("newest");
    setActiveCategory(null);
    setActiveYear(null);
    goToPage(1);
  };

  const advancedFilterCount =
    (activeYear ? 1 : 0) + activeTags.length + (activeSort !== "newest" ? 1 : 0);

  const {
    selectedIds,
    setSelectedIds,
    selectMode,
    toggleSelectMode,
    deleting,
    deletingId,
    toggleSelect,
    handleDelete,
    handleBulkDelete,
    confirmState,
    closeConfirm,
  } = usePostSelection(posts, setPosts, addToast);

  return (
    <div className="mx-auto max-w-[1680px] px-3.5 pb-6 sm:px-6 lg:px-7">
      {/* Sticky Horizontal Pill Chip Bar */}
      {!isFiltersDisabled && (
        <div className="sticky top-14 sm:top-16 z-20 -mx-3.5 border-b border-line/60 bg-background px-3.5 py-2.5 sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Browse categories and media types"
              className="flex flex-1 items-center gap-2 overflow-x-auto scrollbar-none py-0.5"
            >
              {/* Media Type Chips */}
              {[
                { value: null, label: "All" },
                { value: "video", label: "Videos" },
                { value: "image", label: "Photos" },
                { value: "playlist", label: "Playlists" },
              ].map((item) => {
                const isSelected = activeMediaType === item.value && (item.value !== null || !activeCategory);
                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setActiveMediaType(item.value);
                      if (item.value === null) setActiveCategory(null);
                      goToPage(1);
                    }}
                    className={clsx(
                      "h-8 sm:h-9 shrink-0 rounded-xl px-3.5 text-xs sm:text-[13px] font-medium transition-all whitespace-nowrap",
                      isSelected
                        ? "brand-gradient text-white font-semibold shadow-sm shadow-blue-600/25"
                        : "bg-surface text-foreground/85 hover:bg-surface-hover hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}

              {/* Category Chips */}
              {categories.length > 0 && !isPlaylistMode && (
                <>
                  <span className="mx-1 h-5 w-px shrink-0 bg-line" aria-hidden="true" />
                  {categories.map((cat) => {
                    const isSelected = activeCategory === cat.slug;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setActiveCategory(isSelected ? null : cat.slug);
                          goToPage(1);
                        }}
                        className={clsx(
                          "h-8 sm:h-9 shrink-0 rounded-lg px-3 text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap",
                          isSelected
                            ? "bg-foreground text-background font-semibold"
                            : "bg-surface text-foreground hover:bg-surface-hover",
                        )}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            {/* Compact Filters Toggle Button */}
            <button
              type="button"
              onClick={() => setFiltersPanelOpen((prev) => !prev)}
              aria-expanded={filtersPanelOpen}
              className={clsx(
                "inline-flex h-8 sm:h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors",
                filtersPanelOpen || advancedFilterCount > 0
                  ? "bg-foreground text-background"
                  : "bg-surface text-foreground hover:bg-surface-hover",
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Filters</span>
              {advancedFilterCount > 0 && (
                <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-on-accent tabular-nums leading-none">
                  {advancedFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Collapsible Advanced Filters Drawer */}
          <AnimatePresence initial={false}>
            {filtersPanelOpen && (
              <m.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden"
              >
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface/70 p-3">
                  <FeedFilterBar
                    mediaType={activeMediaType}
                    onMediaTypeChange={(type) => {
                      setActiveMediaType(type);
                      goToPage(1);
                    }}
                    category={activeCategory}
                    categories={categories}
                    onCategoryChange={(slug) => {
                      setActiveCategory(slug);
                      goToPage(1);
                    }}
                    year={activeYear}
                    onYearChange={(yearVal) => {
                      setActiveYear(yearVal);
                      goToPage(1);
                    }}
                    selectedTags={activeTags}
                    tags={tags}
                    onTagToggle={handleTagToggle}
                    sort={activeSort}
                    onSortChange={(newSort) => {
                      setActiveSort(newSort);
                      goToPage(1);
                    }}
                    onClearAll={clearAll}
                  />

                  <FeedHeader
                    viewMode={viewMode}
                    onToggleViewMode={setViewMode}
                    isAdmin={isAdmin && !isPlaylistMode}
                    selectMode={selectMode}
                    onToggleSelectMode={isPlaylistMode ? undefined : toggleSelectMode}
                  />
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Active Filter Chips */}
      {!isFiltersDisabled && (
        <div className="mt-2">
          <ActiveFilters
            mediaType={activeMediaType}
            selectedTags={activeTags}
            searchQuery={activeSearchQuery}
            category={activeCategory}
            year={activeYear}
            sort={activeSort}
            onRemoveMediaType={() => {
              setActiveMediaType(null);
              goToPage(1);
            }}
            onRemoveTag={(slug) => {
              setActiveTags((prev) => prev.filter((t) => t !== slug));
              goToPage(1);
            }}
            onRemoveSearch={() => {
              setActiveSearchQuery("");
              goToPage(1);
            }}
            onRemoveCategory={() => {
              setActiveCategory(null);
              goToPage(1);
            }}
            onRemoveYear={() => {
              setActiveYear(null);
              goToPage(1);
            }}
            onClearAll={clearAll}
          />
        </div>
      )}

      {/* Main Content Feed */}
      <div className="mt-3">
        {(isPlaylistMode ? playlistsError : isError) ? (
          <div role="alert" className="rounded-2xl bg-surface p-8 text-center">
            <h2 className="font-display text-lg font-bold">Couldn’t load feed</h2>
            <p className="mt-1.5 text-sm text-muted">
              Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => (isPlaylistMode ? refetchPlaylists() : refetch())}
              className="mt-4 min-h-10 rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90 transition-opacity"
            >
              Try again
            </button>
          </div>
        ) : isPlaylistMode ? (
          loadingPlaylists ? (
            <div
              role="status"
              aria-label="Loading playlists"
              className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 2xl:grid-cols-4 animate-pulse"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-video rounded-xl bg-surface" />
              ))}
            </div>
          ) : publicPlaylists.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-surface/60 px-4 py-16 text-center">
              <p className="font-display text-base font-bold text-foreground">
                No public playlists found
              </p>
              <p className="mt-1 text-sm text-muted">
                Try adjusting your search query or reset filters.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 min-h-10 rounded-full bg-foreground px-5 text-xs font-semibold text-background hover:opacity-90 active:scale-95 transition-all"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-7 lg:grid-cols-3 2xl:grid-cols-4 animate-fade-in">
              {publicPlaylists.map((playlist) => (
                <PlaylistCard key={playlist.id} playlist={playlist} />
              ))}
            </div>
          )
        ) : (
          <FeedPostsDisplay
            posts={posts}
            loading={loading}
            viewMode={viewMode}
            isAdmin={isAdmin}
            selectMode={selectMode}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onDelete={handleDelete}
            onEdit={(p) => setEditingPost(p)}
            deletingId={deletingId}
            onClearFilters={clearAll}
          />
        )}
      </div>

      {/* Bottom Pagination */}
      {!isPaginationDisabled && !isPlaylistMode && totalPages > 1 && (
        <PaginationControls
          page={page}
          totalPages={totalPages}
          total={total}
          loading={loading}
          onNext={handleNextPage}
          onPrev={handlePrevPage}
          onFirst={handleFirstPage}
          onLast={handleLastPage}
          onPage={navigateToPage}
        />
      )}

      {isAdmin && selectMode && (
        <BulkAdminBar
          selectedCount={selectedIds.size}
          onCancel={() => setSelectedIds(new Set())}
          onDelete={handleBulkDelete}
          isDeleting={deleting}
        />
      )}

      {confirmState && (
        <ConfirmModal
          isOpen={confirmState.open}
          onClose={closeConfirm}
          onConfirm={confirmState.onConfirm}
          title={confirmState.title}
          message={confirmState.message}
          variant={confirmState.variant}
          confirmLabel={confirmState.confirmLabel}
          loading={deleting}
        />
      )}

      {editingPost && (
        <EditPostModal
          isOpen={!!editingPost}
          onClose={() => setEditingPost(null)}
          post={editingPost}
          onSuccess={(updated) => {
            setPosts((prev) =>
              prev.map((p) =>
                p.id === updated.id
                  ? {
                      ...p,
                      title: updated.title,
                      description: updated.description,
                      category: updated.category,
                    }
                  : p,
              ),
            );
            addToast("success", "Post updated successfully");
          }}
        />
      )}
    </div>
  );
}
