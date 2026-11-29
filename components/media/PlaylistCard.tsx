"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Heart, Lock, Globe, User } from "lucide-react";
import { PlaylistCoverCollage } from "./PlaylistCoverCollage";
import { PlaylistCardProps, PlaylistLikeData } from "@/types";
import { usePlaylistLikeQuery, usePlaylistLikeMutation } from "@/services/queries";
import { clsx } from "clsx";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { getTimeAgo } from "@/lib/media-utils";

export const PlaylistCard = React.memo(function PlaylistCard({ playlist }: PlaylistCardProps) {
  const requireAuth = useRequireAuth();
  const initialLikes = playlist.likesCount || 0;
  const initialUserLiked = Boolean(playlist.userLiked);

  const { data: likeData } = usePlaylistLikeQuery(playlist.id, false);
  const likeMutation = usePlaylistLikeMutation(playlist.id);

  const [optimisticLike, setOptimisticLike] = useState<PlaylistLikeData | null>(null);

  const currentLikes = optimisticLike?.likes ?? likeData?.likes ?? initialLikes;
  const isLiked = optimisticLike?.userLiked ?? likeData?.userLiked ?? initialUserLiked;

  const createdAgo = useMemo(
    () => (playlist.createdAt ? getTimeAgo(playlist.createdAt) : ""),
    [playlist.createdAt],
  );

  const handleLike = requireAuth((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const nextLiked = !isLiked;
    const nextCount = nextLiked ? currentLikes + 1 : Math.max(0, currentLikes - 1);

    setOptimisticLike({
      likes: nextCount,
      userLiked: nextLiked,
    });

    likeMutation.mutate(undefined, {
      onSettled: () => setOptimisticLike(null),
    });
  });

  const totalItems = playlist.videoCount ?? playlist.itemCount ?? 0;

  return (
    <div className="group relative block rounded-lg select-none">
      {/* Favorite / Like Button */}
      <button
        type="button"
        onClick={handleLike}
        disabled={likeMutation.isPending}
        aria-pressed={isLiked}
        aria-label={isLiked ? `Unlike ${playlist.name}` : `Favorite ${playlist.name}`}
        className={clsx(
          "absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-20 flex min-h-8 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold backdrop-blur-md border shadow-sm active:scale-95 transition-all",
          isLiked
            ? "bg-rose-600/90 text-white border-rose-400/60"
            : "bg-black/70 text-white hover:bg-black/85 border-white/15",
        )}
        title={isLiked ? "Unlike playlist" : "Favorite playlist"}
      >
        <Heart
          className={clsx("h-3 w-3 sm:h-3.5 sm:w-3.5", isLiked && "fill-white")}
          aria-hidden="true"
        />
        <span className="tabular-nums">{currentLikes}</span>
      </button>

      <Link href={`/playlists/${playlist.id}`} className="block rounded-lg">
        {/* Dynamic Collage Card */}
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-[#080d17] ring-1 ring-inset ring-line/60">
          <PlaylistCoverCollage
            thumbnails={playlist.sampleThumbnails || []}
            totalCount={totalItems}
            playlistName={playlist.name}
          />

          {/* Compact Visibility Badge */}
          <div
            className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-20 flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-1 text-[10px] font-medium text-white backdrop-blur-md"
            title={playlist.channel === "public" ? "Public Channel" : "Private Channel"}
          >
            {playlist.channel === "public" ? (
              <Globe className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            ) : (
              <Lock className="h-3 w-3 text-amber-400" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="px-0.5 pt-2 sm:pt-2.5">
          <h3 className="line-clamp-2 text-[13px] sm:text-[15px] font-semibold tracking-[-0.02em] text-foreground leading-snug group-hover:text-accent transition-colors">
            {playlist.name}
          </h3>

          <div className="mt-1 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-muted">
            {playlist.username ? (
              <div className="flex items-center gap-1 truncate">
                <User className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">@{playlist.username}</span>
              </div>
            ) : (
              <span className="tabular-nums">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </span>
            )}
            {createdAgo && (
              <span className="shrink-0 text-[10px] sm:text-[11px]" suppressHydrationWarning>
                {createdAgo}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
});
