"use client";

import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import NextImage from "next/image";
import { Film, Image as ImageIcon, Play, Lock } from "lucide-react";
import { clsx } from "clsx";
import { formatDuration, getTimeAgo, formatCompactNumber } from "@/lib/media-utils";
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

  const isPlaying = useAppStore((s) => s.activePreviewCardId === post.id);
  const setActivePreviewCardId = useAppStore((s) => s.setActivePreviewCardId);

  useEffect(() => {
    return () => {
      if (hoverIntentTimerRef.current) clearTimeout(hoverIntentTimerRef.current);
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
    };
  }, []);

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
      className="relative aspect-video w-full overflow-hidden rounded-lg bg-[#080d17] ring-1 ring-inset ring-line/60 cursor-pointer"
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
          className="pointer-events-none absolute inset-0 z-20 h-full w-full object-cover"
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
            "relative z-10 h-full w-full object-cover transition-[opacity,transform] duration-300 group-hover:scale-[1.03]",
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
            <Film className="h-9 w-9 opacity-60" />
          ) : (
            <ImageIcon className="h-9 w-9 opacity-60" />
          )}
        </div>
      )}

      {/* Subtle bottom gradient for badge legibility */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-12 bg-gradient-to-t from-black/50 to-transparent" />

      {/* Private channel badge */}
      {post.channel === "private" && (
        <div
          className="pointer-events-none absolute left-1.5 top-1.5 sm:left-2 sm:top-2 z-30 flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 backdrop-blur-sm"
          title="Private channel"
        >
          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
          <span className="hidden sm:inline">Private</span>
        </div>
      )}

      {/* Duration / Media Type badge */}
      <div className="pointer-events-none absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 z-30 flex items-center gap-1 rounded-md bg-black/80 px-1.5 py-0.5 sm:px-2 text-[10px] sm:text-[11px] font-medium tabular-nums text-white backdrop-blur-xs">
        {post.mediaType === "video" ? (
          <>
            <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
            {post.duration ? formatDuration(post.duration) : "Video"}
          </>
        ) : post.mediaType === "image" ? (
          <>
            <ImageIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
            Photo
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
        "group relative flex min-w-0 flex-col rounded-lg transition-colors",
        deferRender && "feed-card-deferred",
        selectMode && "select-none cursor-pointer p-1 -m-1",
        selectMode && selected && "ring-2 ring-accent bg-accent-soft/25",
      )}
    >
      {/* Select Mode Checkbox */}
      {selectMode && (
        <div
          className="absolute left-2.5 top-2.5 z-40"
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={selected || false}
            onChange={() => onToggleSelect?.(post.id)}
            aria-label={`Select ${post.title}`}
            className="h-5 w-5 rounded border-line accent-accent shadow"
          />
        </div>
      )}

      {/* Thumbnail */}
      {selectMode ? (
        ThumbnailContent
      ) : (
        <Link href={href} className="block rounded-lg">
          {ThumbnailContent}
        </Link>
      )}

      {/* Info Section */}
      <div className="flex min-w-0 flex-1 flex-col justify-between px-0.5 pt-2 sm:pt-2.5">
        <div>
          {/* Title */}
          {selectMode ? (
            <h3
              className="line-clamp-2 text-[13px] sm:text-[15px] font-semibold tracking-[-0.02em] text-foreground leading-snug break-words"
              title={post.title}
            >
              {post.title}
            </h3>
          ) : (
            <Link href={href} className="block group/title">
              <h3
                className="line-clamp-2 text-[13px] sm:text-[15px] font-semibold tracking-[-0.02em] text-foreground group-hover/title:text-accent transition-colors leading-snug break-words"
                title={post.title}
              >
                {post.title}
              </h3>
            </Link>
          )}

          {/* Tags (show on sm+ or compact on mobile) */}
          {post.tags.length > 0 && (
            <div className="mt-1 hidden sm:flex flex-wrap gap-x-2 gap-y-0.5">
              {post.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag.id}
                  className="text-[11px] text-muted truncate max-w-[110px]"
                >
                  #{tag.name}
                </span>
              ))}
              {post.tags.length > 2 && (
                <span className="text-[11px] text-muted">
                  +{post.tags.length - 2}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-1.5 space-y-0.5">
          {/* Author */}
          {post.author && (
            <div className="flex items-center gap-1.5 min-w-0">
              <Link
                href={`/user/${post.author.username}`}
                onClick={(e) => e.stopPropagation()}
                className="truncate text-[11px] sm:text-xs font-medium text-muted hover:text-foreground transition-colors"
              >
                @{post.author.username}
              </Link>
            </div>
          )}

          {/* Footer stats */}
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-muted">
            {post.views !== undefined && (
              <>
                <span className="shrink-0 tabular-nums">
                  {formatCompactNumber(post.views)} views
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="truncate" suppressHydrationWarning>
              {timeAgo}
            </span>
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
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-black/75 text-white hover:bg-black backdrop-blur-sm transition-colors"
            aria-label="More actions"
            aria-expanded={menuOpen}
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>
          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                }}
              />
              <div className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-line bg-surface p-1 shadow-xl animate-fade-in">
                {onEdit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setMenuOpen(false);
                      onEdit(post);
                    }}
                    className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-surface-hover transition-colors"
                  >
                    Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setMenuOpen(false);
                    onDelete?.(post.id);
                  }}
                  disabled={deleting}
                  className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400 transition-colors"
                >
                  {deleting ? "Deleting…" : "Delete"}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </article>
  );
});
