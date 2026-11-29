"use client";

import React, { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { useCommentsQuery, useAddCommentMutation } from "@/services/queries";
import { CommentsProps } from "@/types";
import { getTimeAgo } from "@/utils";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useToast } from "@/components/ui/Toast";
import { m, AnimatePresence } from "framer-motion";

export function Comments({ postId }: CommentsProps) {
  const requireAuth = useRequireAuth();
  const { addToast } = useToast();
  const [newComment, setNewComment] = useState("");

  const { data: comments = [], isLoading: loading } = useCommentsQuery(postId);
  const addCommentMutation = useAddCommentMutation(postId);

  const handleSubmit = requireAuth((e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newComment.trim();
    if (!trimmed || addCommentMutation.isPending) return;
    addCommentMutation.mutate(trimmed, {
      onSuccess: () => setNewComment(""),
      onError: (err) => {
        addToast("error", err instanceof Error ? err.message : "Failed to post comment");
      },
    });
  });

  if (loading) {
    return (
      <div className="mt-8 space-y-3" aria-busy="true" aria-label="Loading comments">
        <div className="h-6 w-32 rounded-md bg-line animate-pulse" />
        <div className="h-11 w-full rounded-lg bg-surface border border-line animate-pulse" />
      </div>
    );
  }

  return (
    <section aria-label="Comments" className="mt-8">
      <h2 className="mb-4 flex items-center gap-2 font-display text-base sm:text-lg font-semibold text-foreground">
        <MessageSquare className="h-4 w-4 text-muted" aria-hidden="true" />
        <span>
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </span>
      </h2>

      <form onSubmit={handleSubmit} className="mb-6 flex items-center gap-2">
        <input
          type="text"
          aria-label="Add a comment"
          placeholder="Add a comment…"
          value={newComment}
          maxLength={1000}
          onChange={(e) => setNewComment(e.target.value)}
          className="min-h-11 flex-1 rounded-lg border border-line bg-surface px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent transition-colors"
        />
        <m.button
          type="submit"
          whileTap={{ scale: 0.92 }}
          disabled={!newComment.trim() || addCommentMutation.isPending}
          aria-label="Post comment"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-on-accent transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </m.button>
      </form>

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {comments.map((comment, index) => (
            <m.div
              key={comment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
                delay: index < 8 ? index * 0.025 : 0,
              }}
              className="flex gap-3 text-sm"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-accent-soft text-xs font-semibold text-accent">
                {comment.username.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-semibold text-foreground text-xs sm:text-sm">
                    @{comment.username}
                  </span>
                  <span className="text-[11px] text-muted" suppressHydrationWarning>
                    {getTimeAgo(comment.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-foreground/90 break-words whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            </m.div>
          ))}
        </AnimatePresence>

        {comments.length === 0 && (
          <div className="rounded-xl border border-dashed border-line bg-surface/50 px-4 py-8 text-center">
            <p className="text-sm text-muted">
              No comments yet. Start the conversation.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
