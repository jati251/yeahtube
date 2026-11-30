"use client";

import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import NextImage from "next/image";
import { Film, Image as ImageIcon, Play, Lock, MoreVertical } from "lucide-react";
import { clsx } from "clsx";
import { formatDuration, getTimeAgo, formatCompactNumber } from "@/lib/media-utils";
import { useAppStore } from "@/stores/appStore";
import { MediaCardProps } from "@/types";

const AVATAR_PALETTE = [
  "bg-rose-600 text-white",
  "bg-blue-600 text-white",
  "bg-emerald-600 text-white",
  "bg-amber-600 text-white",
  "bg-violet-600 text-white",
  "bg-cyan-600 text-white",
  "bg-orange-600 text-white",
  "bg-pink-600 text-white",
] as const;

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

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
  const avatarClass = useMemo(
    () => (post.author ? getAvatarColor(post.author.username) : "bg-surface text-foreground"),
    [post.author],
  );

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
      className="relative aspect-video w-full overflow-hidden rounded-2xl bg-surface ring-1 ring-inset ring-line/50 group-hover:ring-accent/40 transition-all duration-200 cursor-pointer"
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
          sizes="(max-width: 639px) 50vw, (max-width: 1023px) 50vw, (max-width: 1535px) 33vw, 25vw"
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
        <div className="flex h-full items-center justify-center bg-surface text-muted">
          {post.mediaType === "video" ? (
            <Film className="h-10 w-10 opacity-50" />
          ) : (
            <ImageIcon className="h-10 w-10 opacity-50" />
          )}
        </div>
      )}

      {/* Subtle bottom scrim */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-black/55 to-transparent" />

      {/* Private channel badge */}
      {post.channel === "private" && (
        <div
          className="pointer-events-none absolute left-2 top-2 z-30 flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-medium text-amber-300 backdrop-blur-sm"
          title="Private channel"
        >
          <Lock className="h-3 w-3" aria-hidden="true" />
          <span>Private</span>
        </div>
      )}

      {/* Duration / Media Type badge */}
      <div className="pointer-events-none absolute bottom-2 right-2 z-30 flex items-center gap-1 rounded-md bg-black/80 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white backdrop-blur-xs">
        {post.mediaType === "video" ? (
          post.duration ? (
            formatDuration(post.duration)
          ) : (
            <>
              <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
              Video
            </>
          )
        ) : post.mediaType === "image" ? (
          <>
            <ImageIcon className="h-3 w-3" aria-hidden="true" />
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
        "group relative flex min-w-0 flex-col rounded-xl transition-colors",
        deferRender && "feed-card-deferred",
        selectMode && "select-none cursor-pointer p-1.5 -m-1.5",
        selectMode && selected && "ring-2 ring-accent bg-accent-soft/20",
      )}
    >
      {/* Select Mode Checkbox */}
      {selectMode && (
        <div
          className="absolute left-3 top-3 z-40"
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
        <Link href={href} className="block rounded-xl sm:rounded-2xl">
          {ThumbnailContent}
        </Link>
      )}

      {/* YeahTube Social Metadata Row: Squircle Avatar + Title & Channel */}
      <div className="mt-2 sm:mt-3 flex items-start gap-2 sm:gap-3 min-w-0">
        {post.author && (
          <Link
            href={`/user/${post.author.username}`}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Visit ${post.author.username}'s channel`}
            className={clsx(
              "mt-0.5 flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-bold shadow-xs transition-transform hover:scale-105",
              avatarClass,
            )}
          >
            {post.author.username.charAt(0).toUpperCase()}
          </Link>
        )}

        <div className="min-w-0 flex-1">
          {/* Title */}
          {selectMode ? (
            <h3
              className="line-clamp-2 text-[13px] sm:text-[15px] font-semibold tracking-[-0.015em] text-foreground leading-snug break-words"
              title={post.title}
            >
              {post.title}
            </h3>
          ) : (
            <Link href={href} className="block group/title">
              <h3
                className="line-clamp-2 text-[13px] sm:text-[15px] font-semibold tracking-[-0.015em] text-foreground leading-snug break-words group-hover/title:text-accent transition-colors"
                title={post.title}
              >
                {post.title}
              </h3>
            </Link>
          )}

          {/* Channel Name */}
          {post.author && (
            <Link
              href={`/user/${post.author.username}`}
              onClick={(e) => e.stopPropagation()}
              className="mt-0.5 sm:mt-1 block truncate text-[11px] sm:text-[13px] font-medium text-muted hover:text-foreground transition-colors"
            >
              {post.author.username}
            </Link>
          )}

          {/* Views · Time */}
          <div className="mt-0.5 flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[12px] text-muted">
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

        {/* Admin Actions Menu */}
        {isAdmin && !selectMode && (
          <div className="relative shrink-0 -mr-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setMenuOpen((prev) => !prev);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-foreground transition-colors"
              aria-label="More actions"
              aria-expanded={menuOpen}
            >
              <MoreVertical className="h-4 w-4" aria-hidden="true" />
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
                <div className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-line bg-background p-1 shadow-2xl animate-fade-in">
                  {onEdit && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setMenuOpen(false);
                        onEdit(post);
                      }}
                      className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-surface transition-colors"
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
      </div>
    </article>
  );
});
