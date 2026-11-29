"use client";

import React, { useState, useMemo } from "react";
import { Modal } from "@/components/ui/Modal";
import { useCategoriesQuery, useUpdatePostMutation } from "@/services/queries";
import { EditablePost, EditPostModalProps } from "@/types";
import { Lock, Globe } from "lucide-react";
import { clsx } from "clsx";

export type { EditablePost, EditPostModalProps };

export function EditPostModal({
  post,
  isOpen,
  onClose,
  onSuccess,
}: EditPostModalProps) {
  const [prevPost, setPrevPost] = useState<EditablePost | null>(post);
  const [title, setTitle] = useState(post?.title || "");
  const [description, setDescription] = useState(post?.description || "");
  const [channel, setChannel] = useState<"public" | "private">(post?.channel || "private");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null | undefined>(
    post?.categoryId ?? undefined,
  );
  const [error, setError] = useState("");

  const { data: categoriesData, isLoading: fetchingCategories } = useCategoriesQuery(isOpen);
  const categories = useMemo(() => categoriesData?.categories || [], [categoriesData?.categories]);

  const updateMutation = useUpdatePostMutation(post?.id || 0);

  if (post !== prevPost) {
    setPrevPost(post);
    setTitle(post?.title || "");
    setDescription(post?.description || "");
    setChannel(post?.channel || "private");
    setSelectedCategoryId(post?.categoryId ?? undefined);
    setError("");
  }

  // Derive effective categoryId cleanly even if categories finish loading after mount
  const effectiveCategoryId = useMemo<number | null>(() => {
    if (selectedCategoryId !== undefined) return selectedCategoryId;
    if (post?.category && categories.length > 0) {
      const catName = typeof post.category === "string" ? post.category : post.category.name;
      const matched = categories.find((c) => c.name === catName);
      if (matched) return matched.id;
    }
    return null;
  }, [selectedCategoryId, post?.category, categories]);

  if (!post) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setError("");
    updateMutation.mutate(
      {
        title: title.trim(),
        description: description.trim(),
        categoryId: effectiveCategoryId,
        channel,
      },
      {
        onSuccess: (data) => {
          if (onSuccess && data.post) {
            onSuccess({
              id: data.post.id,
              title: data.post.title,
              description: data.post.description,
              category: data.post.category ?? null,
              categoryId: data.post.categoryId ?? null,
              channel: data.post.channel ?? channel,
            });
          }
          onClose();
        },
        onError: (err) => {
          setError(err.message || "Failed to update post");
        },
      },
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Post">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-lg bg-red-500/10 p-3 text-xs font-medium text-red-600 dark:text-red-400 border border-red-500/20"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="edit-post-title"
            className="block text-xs font-semibold text-foreground mb-1.5"
          >
            Title
          </label>
          <input
            id="edit-post-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="min-h-11 w-full rounded-lg border border-line bg-background px-3.5 text-sm text-foreground focus:border-accent transition-colors"
            placeholder="Enter title"
            required
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-foreground mb-1.5">
            Channel Visibility
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setChannel("private")}
              className={clsx(
                "flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors",
                channel === "private"
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line bg-background text-muted hover:text-foreground",
              )}
            >
              <Lock className="h-4 w-4 text-amber-500" aria-hidden="true" />
              Private
            </button>
            <button
              type="button"
              onClick={() => setChannel("public")}
              className={clsx(
                "flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors",
                channel === "public"
                  ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "border-line bg-background text-muted hover:text-foreground",
              )}
            >
              <Globe className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              Public
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="edit-post-description"
            className="block text-xs font-semibold text-foreground mb-1.5"
          >
            Description
          </label>
          <textarea
            id="edit-post-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-line bg-background p-3 text-sm text-foreground placeholder:text-muted focus:border-accent transition-colors"
            placeholder="Enter description (optional)"
          />
        </div>

        <div>
          <label
            htmlFor="edit-post-category"
            className="block text-xs font-semibold text-foreground mb-1.5"
          >
            Category
          </label>
          {fetchingCategories ? (
            <div className="h-11 w-full animate-pulse rounded-lg bg-line/60" />
          ) : (
            <select
              id="edit-post-category"
              value={effectiveCategoryId ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedCategoryId(val === "" ? null : Number(val));
              }}
              className="min-h-11 w-full rounded-lg border border-line bg-background px-3 text-sm text-foreground focus:border-accent transition-colors"
            >
              <option value="">None (Uncategorized)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="pt-4 border-t border-line flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={updateMutation.isPending}
            className="min-h-10 rounded-lg px-4 text-xs sm:text-sm font-medium text-muted hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="min-h-10 rounded-lg bg-accent px-4 text-xs sm:text-sm font-semibold text-on-accent hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {updateMutation.isPending ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
