"use client";

import React, { useState } from "react";
import { Heart } from "lucide-react";
import { usePlaylistLikeQuery, usePlaylistLikeMutation } from "@/services/queries";
import { PlaylistLikeData } from "@/types";
import { clsx } from "clsx";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export function PlaylistLikeButton({
  playlistId,
  initialLikes = 0,
  initialUserLiked = false,
}: {
  playlistId: number;
  initialLikes?: number;
  initialUserLiked?: boolean;
}) {
  const requireAuth = useRequireAuth();
  const { data: likeData } = usePlaylistLikeQuery(playlistId);
  const likeMutation = usePlaylistLikeMutation(playlistId);

  const [optimisticLike, setOptimisticLike] = useState<PlaylistLikeData | null>(null);

  const currentLikes = optimisticLike?.likes ?? likeData?.likes ?? initialLikes;
  const isLiked = optimisticLike?.userLiked ?? likeData?.userLiked ?? initialUserLiked;

  const handleToggle = requireAuth(() => {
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

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={likeMutation.isPending}
      aria-pressed={isLiked}
      className={clsx(
        "flex min-h-10 sm:min-h-11 items-center gap-2 rounded-lg px-3.5 text-xs sm:text-sm font-medium border transition-colors active:scale-95",
        isLiked
          ? "bg-rose-500/10 text-rose-600 border-rose-500/30 dark:text-rose-400"
          : "bg-surface text-foreground hover:bg-surface-hover border-line",
      )}
    >
      <Heart
        className={clsx("h-4 w-4", isLiked ? "fill-current text-rose-500" : "text-muted")}
        aria-hidden="true"
      />
      <span className="tabular-nums">
        {isLiked ? "Favorited" : "Favorite"} ({currentLikes})
      </span>
    </button>
  );
}
