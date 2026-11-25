"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Users, Lock, Globe, User } from "lucide-react";
import { PlaylistCoverCollage } from "./PlaylistCoverCollage";
import { PlaylistCardProps, PlaylistLikeData } from "@/types";
import { usePlaylistLikeQuery, usePlaylistLikeMutation } from "@/services/queries";
import { clsx } from "clsx";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export const PlaylistCard = React.memo(function PlaylistCard({ playlist }: PlaylistCardProps) {
  const requireAuth = useRequireAuth();
  const initialLikes = playlist.likesCount || 0;
  const initialUserLiked = Boolean(playlist.userLiked);

  // Read cached like state without firing N+1 GET requests per card on grid load
  const { data: likeData } = usePlaylistLikeQuery(playlist.id, false);
  const likeMutation = usePlaylistLikeMutation(playlist.id);

  const [optimisticLike, setOptimisticLike] = useState<PlaylistLikeData | null>(null);

  const currentLikes = optimisticLike?.likes ?? likeData?.likes ?? initialLikes;
  const isLiked = optimisticLike?.userLiked ?? likeData?.userLiked ?? initialUserLiked;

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
  const isPublic = Boolean(playlist.isPublic);

  return (
    <div className="group relative block rounded-lg select-none">
      {/* Favorite / Like Button (sibling of Link for valid accessible HTML) */}
      <button
        type="button"
        onClick={handleLike}
        disabled={likeMutation.isPending}
        aria-pressed={isLiked}
        aria-label={isLiked ? `Unlike ${playlist.name}` : `Favorite ${playlist.name}`}
        className={clsx(
          "absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 z-20 flex items-center gap-1 sm:gap-1.5 rounded-full px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-xs font-semibold backdrop-blur-md border shadow-md active:scale-90 transition-all",
          isLiked
            ? "bg-rose-600/90 text-white border-rose-400/80 shadow-rose-900/30"
            : "bg-black/65 text-white hover:bg-black/85 border-white/15",
        )}
        title={isLiked ? "Unlike playlist" : "Favorite playlist"}
      >
        <Heart className={clsx("h-3 w-3 sm:h-3.5 sm:w-3.5", isLiked ? "fill-white text-white" : "text-white")} />
        <span className="tabular-nums">{currentLikes}</span>
      </button>

      <Link href={`/playlists/${playlist.id}`} className="block">
        {/* 5-Cover Dynamic Collage Card */}
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-[#05080e] ring-1 ring-inset ring-white/5">
          <PlaylistCoverCollage
            thumbnails={playlist.sampleThumbnails || []}
            totalCount={totalItems}
            playlistName={playlist.name}
          />

          {/* Top Badges (Channel + Sharing) */}
          <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 z-20 flex flex-wrap items-center gap-1 sm:gap-1.5">
            <div
              className="flex items-center justify-center rounded-full bg-black/65 backdrop-blur-md p-1 sm:p-1.5 border border-white/10 shadow-sm"
              title={playlist.channel === "public" ? "Public Channel" : "Private Channel"}
            >
              {playlist.channel === "public" ? (
                <Globe className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-400" />
              ) : (
                <Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-400" />
              )}
            </div>

            <div
              className="flex items-center justify-center rounded-full bg-black/65 backdrop-blur-md p-1 sm:p-1.5 border border-white/10 shadow-sm"
              title={isPublic ? "Shared" : "Personal"}
            >
              {isPublic ? (
                <Users className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-blue-400" />
              ) : (
                <Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-zinc-400" />
              )}
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="px-0.5 pt-2 sm:pt-3">
          <h3 className="line-clamp-2 text-[13px] sm:text-[15px] font-medium tracking-tight text-foreground leading-snug group-hover:text-accent transition-colors">
            {playlist.name}
          </h3>

          <div className="mt-1.5 sm:mt-2 flex items-center justify-between gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-muted">
            {playlist.username && (
              <div className="flex items-center gap-1 sm:gap-1.5 truncate">
                <User className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                <span className="truncate">{playlist.username}</span>
              </div>
            )}
            <span className="shrink-0 text-[10px] sm:text-[11px] text-muted" suppressHydrationWarning>
              {playlist.createdAt ? new Date(playlist.createdAt).toLocaleDateString() : ""}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
});
