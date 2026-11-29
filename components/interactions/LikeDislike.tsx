"use client";

import React, { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { useLikeQuery, useLikeMutation, LikeData } from "@/services/queries";
import { LikeDislikeProps } from "@/types";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { formatCompactNumber } from "@/utils";
import { m } from "framer-motion";

export function LikeDislike({ postId, variant = "horizontal" }: LikeDislikeProps) {
  const requireAuth = useRequireAuth();

  const { data = { likes: 0, dislikes: 0, userAction: null }, isLoading: loading } =
    useLikeQuery(postId);
  const likeMutation = useLikeMutation(postId);

  const [optimisticState, setOptimisticState] = useState<LikeData | null>(null);
  const current = optimisticState || data;

  const handleAction = requireAuth((action: "like" | "dislike") => {
    const prevAction = current.userAction;
    const newAction = prevAction === action ? "none" : action;

    let newLikes = current.likes;
    let newDislikes = current.dislikes;

    if (prevAction === "like") newLikes = Math.max(0, newLikes - 1);
    if (prevAction === "dislike") newDislikes = Math.max(0, newDislikes - 1);

    if (newAction === "like") newLikes += 1;
    if (newAction === "dislike") newDislikes += 1;

    setOptimisticState({
      likes: newLikes,
      dislikes: newDislikes,
      userAction: newAction === "none" ? null : newAction,
    });

    likeMutation.mutate(newAction, {
      onSettled: () => setOptimisticState(null),
    });
  });

  if (variant === "vertical") {
    return (
      <div className="flex flex-col items-center gap-4">
        <m.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={() => handleAction("like")}
          disabled={loading}
          aria-label="Like"
          aria-pressed={current.userAction === "like"}
          className="flex flex-col items-center gap-1 group drop-shadow-lg disabled:opacity-50"
        >
          <div
            className={`p-3 rounded-full text-white backdrop-blur-md transition-colors border border-white/10 ${
              current.userAction === "like"
                ? "bg-accent text-on-accent border-accent"
                : "bg-zinc-900/60 group-hover:bg-zinc-800 text-zinc-200"
            }`}
          >
            <ThumbsUp
              className={`h-6 w-6 ${current.userAction === "like" ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          </div>
          <span className="text-xs text-white font-medium tabular-nums drop-shadow">
            {formatCompactNumber(current.likes)}
          </span>
        </m.button>

        <m.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={() => handleAction("dislike")}
          disabled={loading}
          aria-label="Dislike"
          aria-pressed={current.userAction === "dislike"}
          className="flex flex-col items-center gap-1 group drop-shadow-lg disabled:opacity-50"
        >
          <div
            className={`p-3 rounded-full text-white backdrop-blur-md transition-colors border border-white/10 ${
              current.userAction === "dislike"
                ? "bg-red-600 text-white border-red-400"
                : "bg-zinc-900/60 group-hover:bg-zinc-800 text-zinc-200"
            }`}
          >
            <ThumbsDown
              className={`h-6 w-6 ${current.userAction === "dislike" ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          </div>
          <span className="text-xs text-white font-medium tabular-nums drop-shadow">
            {formatCompactNumber(current.dislikes)}
          </span>
        </m.button>
      </div>
    );
  }

  return (
    <div className="inline-flex min-h-10 sm:min-h-11 items-center rounded-lg border border-line bg-surface overflow-hidden">
      <m.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={() => handleAction("like")}
        disabled={loading}
        aria-label={`Like (${current.likes})`}
        aria-pressed={current.userAction === "like"}
        className={`flex min-h-10 sm:min-h-11 items-center gap-1.5 pl-3.5 pr-3 text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 ${
          current.userAction === "like"
            ? "bg-accent-soft text-accent"
            : "text-foreground hover:bg-surface-hover"
        }`}
      >
        <ThumbsUp
          className={`h-4 w-4 ${current.userAction === "like" ? "fill-current text-accent" : "text-muted"}`}
          aria-hidden="true"
        />
        <span className="tabular-nums">{formatCompactNumber(current.likes)}</span>
      </m.button>

      <div className="h-5 w-px bg-line shrink-0" aria-hidden="true" />

      <m.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={() => handleAction("dislike")}
        disabled={loading}
        aria-label={`Dislike (${current.dislikes})`}
        aria-pressed={current.userAction === "dislike"}
        className={`flex min-h-10 sm:min-h-11 items-center gap-1.5 pl-3 pr-3.5 text-xs sm:text-sm font-medium transition-colors disabled:opacity-50 ${
          current.userAction === "dislike"
            ? "bg-red-500/10 text-red-600 dark:text-red-400"
            : "text-foreground hover:bg-surface-hover"
        }`}
      >
        <ThumbsDown
          className={`h-4 w-4 ${current.userAction === "dislike" ? "fill-current text-red-600 dark:text-red-400" : "text-muted"}`}
          aria-hidden="true"
        />
        <span className="tabular-nums">{formatCompactNumber(current.dislikes)}</span>
      </m.button>
    </div>
  );
}
