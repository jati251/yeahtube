"use client";

import React, { useEffect, useState, useMemo, useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Calendar,
  Pencil,
  BookmarkPlus,
  Eye,
  Clock,
  Folder,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { VideoPlayer } from "@/components/media/VideoPlayer";
import { PhotoGallery } from "@/components/media/PhotoGallery";
import { MediaListItem } from "@/components/media/MediaListItem";
import { LikeDislike } from "@/components/interactions/LikeDislike";
import { Comments } from "@/components/interactions/Comments";
import { SaveToPlaylist } from "@/components/interactions/SaveToPlaylist";
import { ShareButton } from "@/components/interactions/ShareButton";
import dynamic from "next/dynamic";
import {
  getQualityLabel,
  formatDate,
  formatViews,
  getTimeAgo,
  formatDuration,
} from "@/utils";
import { WatchPageClientProps, VideoData, ImageData, PostData } from "@/types";
import { trackWatchHistory, trackPostView } from "@/services/queries";
import { clsx } from "clsx";
import { useInView } from "@/hooks/useInView";
import { m, AnimatePresence } from "framer-motion";

import { useRecommendationsQuery, useSessionQuery } from "@/services/queries";
import { useAppStore } from "@/stores/appStore";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export type { VideoData, ImageData, PostData };

const emptySubscribe = () => () => {};

const EditPostModal = dynamic(
  () => import("@/components/media/EditPostModal").then((m) => m.EditPostModal),
  { ssr: false },
);

export function WatchPageClient({
  post,
  canEdit = false,
  videos,
  images = [],
  tags = [],
  recommendations = [],
}: WatchPageClientProps) {
  const requireAuth = useRequireAuth();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const storeTheaterMode = useAppStore((s) => s.theaterMode);
  const setTheaterMode = useAppStore((s) => s.setTheaterMode);
  const isTheater = mounted && storeTheaterMode;
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [showTechSpecs, setShowTechSpecs] = useState(false);
  const [postData, setPostData] = useState(post);
  const currentVideo = videos[currentVideoIndex] || videos[0];

  const quality = useMemo(
    () => (currentVideo ? getQualityLabel(currentVideo.width, currentVideo.height) : null),
    [currentVideo],
  );

  const { ref: loadMoreRef, inView } = useInView({
    rootMargin: "200px",
  });

  const showPublicPosts = useAppStore((s) => s.showPublicPosts);
  const channelFilter = showPublicPosts ? null : "private";

  const {
    data: recsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useRecommendationsQuery(post.id, recommendations, 3, channelFilter);

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Flatten and filter duplicates
  const recs = useMemo(() => {
    if (!recsData) return [];

    const uniquePosts = new Map();
    uniquePosts.set(post.id, true); // Exclude current post

    const result = [];
    for (const page of recsData.pages) {
      if (!page?.posts) continue;
      for (const p of page.posts) {
        if (!uniquePosts.has(p.id)) {
          uniquePosts.set(p.id, true);
          result.push(p);
        }
      }
    }
    return result;
  }, [recsData, post.id]);

  const { data: session } = useSessionQuery();

  // Record user watch history
  useEffect(() => {
    if (session?.authenticated) {
      trackWatchHistory(post.id);
    }
  }, [post.id, session?.authenticated]);

  const handleViewThresholdReached = useCallback(() => {
    trackPostView(post.id);
  }, [post.id]);

  const qualityOptions =
    videos.length > 1
      ? videos.map((v, idx) => ({
          label: getQualityLabel(v.width, v.height)?.label ?? "Auto",
          src: v.streamUrl,
          type: v.mimeType,
          width: v.width,
          height: v.height,
          isCurrent: idx === currentVideoIndex,
        }))
      : undefined;

  const handleQualityChange = (option: { label: string; src: string; type?: string }) => {
    const idx = videos.findIndex((v) => v.streamUrl === option.src);
    if (idx >= 0) {
      setCurrentVideoIndex(idx);
    }
  };

  return (
    <div className="mx-auto max-w-[1680px] px-3.5 pt-0 pb-6 sm:px-6 sm:py-5 lg:px-7">
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 lg:grid-cols-12 xl:gap-x-7">
        <div
          className={clsx(
            "sticky top-14 z-30 -mx-3.5 bg-black sm:top-16 sm:mx-0 sm:bg-transparent lg:static lg:col-start-1 lg:row-start-1",
            isTheater
              ? "lg:col-span-12 lg:rounded-2xl lg:bg-[#05070b] lg:px-6 lg:py-4"
              : "lg:col-span-8",
          )}
        >
          {currentVideo && (
            <div
              className={clsx(
                "relative",
                isTheater && "lg:mx-auto lg:w-full lg:max-w-[min(100%,calc(76dvh*16/9))]",
              )}
            >
              <VideoPlayer
                key={post.id}
                src={currentVideo.streamUrl}
                title={postData.title}
                poster={currentVideo.thumbnailUrl || undefined}
                type={currentVideo.mimeType}
                width={currentVideo.width}
                height={currentVideo.height}
                qualityOptions={qualityOptions}
                onQualityChange={handleQualityChange}
                onViewThresholdReached={handleViewThresholdReached}
                viewThresholdSeconds={5}
                theaterMode={isTheater}
                onToggleTheater={() => setTheaterMode(!storeTheaterMode)}
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-8 lg:col-start-1 lg:row-start-2">
          <div className="mt-2 sm:mt-3 lg:mt-0">
            {/* Title */}
            <h1 className="font-display text-lg sm:text-xl font-bold text-foreground break-words leading-snug">
              {postData.title}
            </h1>

            {/* Author & Pill Action Bar (YouTube style) */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pb-3">
              <div className="flex items-center gap-3 min-w-0">
                {postData.author ? (
                  <Link
                    href={`/user/${postData.author.username}`}
                    className="flex items-center gap-3 min-w-0 group/owner"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-on-accent">
                      {postData.author.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-bold text-foreground group-hover/owner:text-accent text-sm sm:text-base transition-colors">
                          {postData.author.username}
                        </span>
                        {postData.channel && (
                          <span
                            className={clsx(
                              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                              postData.channel === "public"
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                : "bg-amber-500/15 text-amber-600 dark:text-amber-400",
                            )}
                          >
                            {postData.channel}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-muted">
                        Uploaded {formatDate(postData.createdAt)}
                      </span>
                    </div>
                  </Link>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-muted">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    {formatDate(postData.createdAt)}
                  </div>
                )}
              </div>

              {/* Action Buttons — Soft Pill Style */}
              <div className="flex max-w-full items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
                <div className="shrink-0">
                  <LikeDislike postId={post.id} />
                </div>
                <m.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={requireAuth(() => setShowSaveModal(true))}
                  className="flex h-9 sm:h-10 shrink-0 items-center gap-2 rounded-full bg-surface px-4 text-xs sm:text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover"
                >
                  <BookmarkPlus className="h-4 w-4 text-foreground/80" aria-hidden="true" />
                  Save
                </m.button>
                <div className="shrink-0">
                  <ShareButton title={postData.title} />
                </div>
                {canEdit && (
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setShowEditModal(true)}
                    className="flex h-9 sm:h-10 shrink-0 items-center gap-2 rounded-full bg-surface px-4 text-xs sm:text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover"
                  >
                    <Pencil className="h-4 w-4 text-foreground/80" aria-hidden="true" />
                    Edit
                  </m.button>
                )}
              </div>
            </div>

            {/* Soft Borderless Video Description Box (YouTube style) */}
            <div className="mt-2 rounded-xl bg-surface p-4">
              {/* Metadata Highlights Bar */}
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs font-medium text-muted pb-3 border-b border-line">
                <div className="flex items-center gap-1.5 text-foreground font-semibold">
                  <Eye className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span className="tabular-nums">{formatViews(postData.views)}</span>
                </div>

                <span className="text-muted text-xs" suppressHydrationWarning>
                  {getTimeAgo(postData.createdAt)}
                </span>

                {postData.category && (
                  <Link
                    href={`/?category=${postData.category.slug}`}
                    className="inline-flex min-h-7 items-center gap-1.5 rounded-md bg-accent-soft px-2.5 text-xs font-medium text-accent transition-opacity hover:opacity-80"
                  >
                    <Folder className="h-3 w-3" aria-hidden="true" />
                    <span>{postData.category.name}</span>
                  </Link>
                )}

                {quality && (
                  <span className="rounded-md border border-line bg-background px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-foreground">
                    {quality.label}
                  </span>
                )}

                {currentVideo?.duration ? (
                  <div className="flex items-center gap-1 text-muted text-xs tabular-nums">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{formatDuration(currentVideo.duration)}</span>
                  </div>
                ) : null}
              </div>

              {/* Description Body */}
              {postData.description ? (
                <div className="mt-3">
                  <p
                    className={clsx(
                      "whitespace-pre-wrap text-sm text-foreground/90 leading-relaxed transition-all",
                      !isDescExpanded && "line-clamp-3",
                    )}
                  >
                    {postData.description}
                  </p>
                  {postData.description.length > 180 && (
                    <button
                      type="button"
                      onClick={() => setIsDescExpanded(!isDescExpanded)}
                      className="mt-2 inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-accent hover:opacity-80 transition-opacity"
                    >
                      {isDescExpanded ? (
                        <>
                          Show less <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Show more <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <p className="mt-3 text-xs italic text-muted">
                  No description provided.
                </p>
              )}

              {/* Tags */}
              {tags.length > 0 && (
                <div className="mt-3.5 pt-3 border-t border-line flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <Link
                      key={tag.id}
                      href={`/?tags=${tag.slug}`}
                      className="inline-flex min-h-8 items-center rounded-md border border-line bg-background px-2.5 text-xs font-medium text-muted transition-colors hover:text-foreground hover:border-muted"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Technical Specifications Accordion */}
              <div className="mt-3.5 pt-3 border-t border-line">
                <button
                  type="button"
                  aria-expanded={showTechSpecs}
                  onClick={() => setShowTechSpecs(!showTechSpecs)}
                  className="flex min-h-8 items-center gap-1.5 text-xs font-semibold text-muted hover:text-foreground transition-colors"
                >
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Media details & specs</span>
                  <ChevronDown
                    className={clsx(
                      "h-3.5 w-3.5 transition-transform duration-200",
                      showTechSpecs && "rotate-180",
                    )}
                  />
                </button>

                <AnimatePresence>
                  {showTechSpecs && (
                    <m.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden pt-2.5"
                    >
                      <div className="grid grid-cols-2 gap-3 text-xs rounded-lg bg-background p-3 border border-line">
                        <div>
                          <p className="text-[10px] uppercase font-semibold tracking-wider text-muted">Resolution</p>
                          <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                            {currentVideo?.width && currentVideo?.height
                              ? `${currentVideo.width} × ${currentVideo.height}`
                              : "Adaptive HLS"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-semibold tracking-wider text-muted">Visibility</p>
                          <p className="mt-0.5 font-semibold capitalize text-foreground">
                            {postData.channel || "Private"}
                          </p>
                        </div>
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {images.length > 0 && (
            <div className="mt-8">
              <h2 className="mb-3 font-display text-lg font-semibold text-foreground">
                Photos ({images.length})
              </h2>
              <PhotoGallery photos={images} />
            </div>
          )}

          <Comments postId={post.id} />
        </div>

        <aside
          aria-label="Up next"
          className={clsx(
            "space-y-3 lg:col-span-4 lg:col-start-9 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:pr-1 scrollbar-none",
            isTheater ? "lg:row-start-2" : "lg:row-start-1 lg:row-span-2",
          )}
        >
          <h2 className="font-display text-base sm:text-lg font-bold text-foreground">
            Up next
          </h2>
          <div className="flex flex-col gap-1">
            {recs.length > 0 ? (
              recs.map((rec) => (
                <MediaListItem key={rec.id} post={rec} />
              ))
            ) : (
              <p className="text-sm text-muted py-4">
                No recommendations found
              </p>
            )}

            {hasNextPage && (
              <div ref={loadMoreRef} className="py-4 flex justify-center">
                {isFetchingNextPage ? (
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-accent" />
                ) : null}
              </div>
            )}
          </div>
        </aside>
      </div>

      {showSaveModal && (
        <SaveToPlaylist postId={post.id} onClose={() => setShowSaveModal(false)} />
      )}

      {showEditModal && (
        <EditPostModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          post={postData}
          onSuccess={(updated) => {
            setPostData((prev) => ({
              ...prev,
              title: updated.title,
              description: updated.description,
              categoryId: updated.categoryId,
              channel: updated.channel ?? prev.channel,
            }));
          }}
        />
      )}
    </div>
  );
}
