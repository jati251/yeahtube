"use client";

import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import NextImage from "next/image";
import { Film, Image as ImageIcon, Play } from "lucide-react";
import { clsx } from "clsx";
import { formatDuration, getTimeAgo } from "@/lib/media-utils";
import { useAppStore } from "@/stores/appStore";
import { MediaCardProps } from "@/types";

export const MediaCard = React.memo(function MediaCard({
  post,
  isAdmin,
  selectMode,
  selected,
  onToggleSelect,
  onDelete,
  onEdit,
  deleting,
  priority = false,
  deferRender = false,
}: MediaCardProps) {
  const href =
    post.mediaType === "video" ? `/watch?v=${post.slug || post.id}` : `/view/${post.id}`;

  const timeAgo = useMemo(() => getTimeAgo(post.createdAt), [post.createdAt]);

  const [menuOpen, setMenuOpen] = useState(false);
  const [previewTriggered, setPreviewTriggered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverIntentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Scoped boolean selector: only the 1-2 cards transitioning play state re-render
  const isPlaying = useAppStore((s) => s.activePreviewCardId === post.id);
  const setActivePreviewCardId = useAppStore((s) => s.setActivePreviewCardId);

  // Clean up any pending timers on unmount
  useEffect(() => {
    return () => {
      if (hoverIntentTimerRef.current) clearTimeout(hoverIntentTimerRef.current);
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
    };
  }, []);

  // Auto-stop mobile preview after 3 seconds
  const startPlaying = useCallback(() => {
    setActivePreviewCardId(post.id);

    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }

    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
      previewTimerRef.current = setTimeout(() => {
        setPreviewTriggered(false);
        setActivePreviewCardId(null);
        if (videoRef.current) {
          videoRef.current.pause();
          videoRef.current.currentTime = 0;
        }
      }, 3000);
    }
  }, [post.id, setActivePreviewCardId]);

  const stopPlaying = useCallback(() => {
    setPreviewTriggered(false);
    if (hoverIntentTimerRef.current) {
      clearTimeout(hoverIntentTimerRef.current);
      hoverIntentTimerRef.current = null;
    }
    if (useAppStore.getState().activePreviewCardId === post.id) {
      setActivePreviewCardId(null);
    }
    if (previewTimerRef.current) {
      clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.removeAttribute("src");
      try {
        videoRef.current.load();
      } catch {}
    }
  }, [post.id, setActivePreviewCardId]);

  const handleMouseEnter = useCallback(() => {
    if (!post.previewUrl) return;
    if (hoverIntentTimerRef.current) clearTimeout(hoverIntentTimerRef.current);
    // 220ms hover intent delay prevents accidental triggers when cursor sweeps across cards
    hoverIntentTimerRef.current = setTimeout(() => {
      startPlaying();
    }, 220);
  }, [post.previewUrl, startPlaying]);

  const handleMouseLeave = useCallback(() => {
    if (hoverIntentTimerRef.current) {
      clearTimeout(hoverIntentTimerRef.current);
      hoverIntentTimerRef.current = null;
    }
    if (post.previewUrl) stopPlaying();
  }, [post.previewUrl, stopPlaying]);

  const ThumbnailContent = (
    <div
      className="relative aspect-video w-full overflow-hidden rounded-lg bg-[#05080e] ring-1 ring-inset ring-white/5 cursor-pointer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={(e) => {
        if (post.previewUrl && !previewTriggered) {
          e.stopPropagation();
          startPlaying();
          setPreviewTriggered(true);
        }
      }}
      onTouchCancel={() => {
        if (post.previewUrl) stopPlaying();
      }}
    >
      {post.previewUrl && isPlaying && (
        <video
          ref={videoRef}
          src={post.previewUrl}
          autoPlay
          className="pointer-events-none absolute inset-0 z-20 h-full w-full object-contain"
          muted
          loop
          playsInline
        />
      )}
      {post.thumbnailUrl ? (
        <NextImage
          src={post.thumbnailUrl}
          alt={post.title}
          fill
          sizes="(max-width: 639px) 50vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
          className={clsx(
            "relative z-10 mx-auto h-full w-full object-contain transition-[opacity,transform] duration-300 group-hover:scale-[1.03]",
            isPlaying ? "opacity-0" : "opacity-100",
          )}
          loading={priority ? undefined : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          priority={priority}
          decoding="async"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-muted">
          {post.mediaType === "video" ? (
            <Film className="h-10 w-10" />
          ) : (
            <ImageIcon className="h-10 w-10" />
          )}
        </div>
      )}

      <div className="pointer-events-none absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 z-30 flex items-center gap-1 sm:gap-1.5 rounded bg-black/85 px-1.5 py-0.5 sm:px-2 sm:py-0.5 text-[10px] sm:text-[11px] font-medium tabular-nums text-white">
        {post.mediaType === "video" ? (
          <>
            <Play className="h-2 w-2 sm:h-2.5 sm:w-2.5 fill-current" />
            {post.duration ? formatDuration(post.duration) : "Video"}
          </>
        ) : post.mediaType === "image" ? (
          <>
            <ImageIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> Photo
          </>
        ) : (
          "Mixed"
        )}
      </div>
    </div>
  );

  return (
    <article
      onClick={() => {
        if (selectMode) {
          onToggleSelect?.(post.id);
        }
      }}
      className={clsx(
        "group relative flex min-w-0 flex-col rounded-lg",
        deferRender && "feed-card-deferred",
        selectMode && "select-none cursor-pointer",
        selectMode && selected && "ring-2 ring-accent bg-accent-soft/20",
      )}
    >
      {/* Select Mode Checkbox */}
      {selectMode && (
        <div
          className="absolute left-2 top-2 z-40"
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={selected || false}
            onChange={() => onToggleSelect?.(post.id)}
            aria-label={`Select ${post.title}`}
            className="h-6 w-6 rounded border-line accent-accent"
          />
        </div>
      )}

      {/* Thumbnail */}
      {selectMode ? (
        ThumbnailContent
      ) : (
        <Link href={href} className="block">
          {ThumbnailContent}
        </Link>
      )}

      {/* Info Section */}
      <div className="flex min-w-0 flex-1 flex-col justify-between px-0.5 pt-2 sm:pt-2.5">
        <div>
          {/* Title */}
          {selectMode ? (
            <h3
              className="line-clamp-2 text-[13px] sm:text-[15px] font-medium tracking-[-0.02em] text-foreground leading-snug break-words"
              title={post.title}
            >
              {post.title}
            </h3>
          ) : (
            <Link href={href} className="block group/title">
              <h3
                className="line-clamp-2 text-[13px] sm:text-[15px] font-medium tracking-[-0.02em] text-foreground group-hover/title:text-accent transition-colors leading-snug break-words"
                title={post.title}
              >
                {post.title}
              </h3>
            </Link>
          )}

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-1 sm:mt-1.5 flex flex-wrap gap-x-1.5 sm:gap-x-2 gap-y-0.5 sm:gap-y-1">
              {post.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag.id}
                  className="text-[10px] sm:text-[11px] text-muted truncate max-w-[70px] sm:max-w-none"
                >
                  #{tag.name}
                </span>
              ))}
              {post.tags.length > 2 && (
                <span className="text-[10px] sm:text-[11px] text-muted">
                  +{post.tags.length - 2}
                </span>
              )}
            </div>
          )}
        </div>

        <div>
          {/* Owner & Channel Info */}
          {post.author && (
            <div className="mt-1 sm:mt-2 flex items-center justify-between gap-1.5 sm:gap-2">
              <Link
                href={`/user/${post.author.username}`}
                onClick={(e) => e.stopPropagation()}
                className="flex min-h-6 sm:min-h-7 min-w-0 items-center text-[11px] sm:text-xs text-muted hover:text-foreground truncate group/author"
              >
                <span className="truncate group-hover/author:underline">
                  @{post.author.username}
                </span>
              </Link>

              {post.channel === "private" && (
                <span className="shrink-0 rounded border border-line px-1 sm:px-1.5 py-0.5 text-[9px] sm:text-[10px] text-muted">
                  {post.channel}
                </span>
              )}
            </div>
          )}

          {/* Footer stats */}
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 sm:gap-x-2.5 text-[10px] sm:text-[11px] text-muted">
            <p className="truncate" suppressHydrationWarning>{timeAgo}</p>
            {post.views !== undefined && (
              <p className="shrink-0 tabular-nums">{post.views.toLocaleString()} views</p>
            )}
          </div>
        </div>
      </div>

      {/* Admin Menu */}
      {isAdmin && !selectMode && (
        <div className="absolute right-1.5 top-1.5 sm:right-2 sm:top-2 z-30 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              setMenuOpen((prev) => !prev);
            }}
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-md bg-black/80 text-white hover:bg-black transition-colors"
            aria-label="More actions"
          >
            <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>
          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 z-20 mt-1 w-32 rounded-lg border border-line bg-surface py-1 shadow-xl animate-fade-in">
                {onEdit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setMenuOpen(false);
                      onEdit(post);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-foreground hover:bg-background transition-colors"
                  >
                    Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(false);
                    onDelete?.(post.id);
                  }}
                  disabled={deleting}
                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950/40 transition-colors"
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </article>
  );
});
