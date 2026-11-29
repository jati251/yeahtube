"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import NextImage from "next/image";
import dynamic from "next/dynamic";
import { ArrowLeft, Calendar, Pencil, Eye, Folder } from "lucide-react";
import { PhotoGallery } from "@/components/media/PhotoGallery";
import { MediaCard } from "@/components/media/MediaCard";
import { LikeDislike } from "@/components/interactions/LikeDislike";
import { ShareButton } from "@/components/interactions/ShareButton";
import { ViewPageClientProps } from "@/types";
import { formatDate, formatViews, getTimeAgo } from "@/utils";
import { trackPostView } from "@/services/queries";
import { clsx } from "clsx";
import { m } from "framer-motion";

const EditPostModal = dynamic(
  () => import("@/components/media/EditPostModal").then((m) => m.EditPostModal),
  { ssr: false },
);

export function ViewPageClient({
  post,
  canEdit = false,
  images,
  videos,
  tags,
  recommendations = [],
}: ViewPageClientProps) {
  const router = useRouter();
  const [showEditModal, setShowEditModal] = useState(false);
  const [postData, setPostData] = useState(post);

  useEffect(() => {
    const timer = setTimeout(() => {
      trackPostView(post.id);
    }, 3000);
    return () => clearTimeout(timer);
  }, [post.id]);

  return (
    <div className="mx-auto max-w-[1440px] px-3.5 py-5 sm:px-6 sm:py-7 lg:px-10">
      {/* Back button */}
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-lg px-2.5 -ml-2.5 text-sm font-medium text-muted hover:bg-surface hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </button>

      {/* Main content */}
      <div className="mx-auto max-w-5xl">
        <PhotoGallery photos={images} />

        {/* Post info */}
        <div className="mt-5">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-foreground break-words leading-snug">
            {postData.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-3 min-w-0">
              {postData.author ? (
                <Link
                  href={`/user/${postData.author.username}`}
                  className="flex items-center gap-3 min-w-0 group/owner"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-accent-soft text-sm font-semibold text-accent">
                    {postData.author.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-semibold text-foreground group-hover/owner:text-accent text-sm sm:text-base transition-colors">
                        @{postData.author.username}
                      </span>
                      {postData.channel && (
                        <span
                          className={clsx(
                            "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider border",
                            postData.channel === "public"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400"
                              : "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
                          )}
                        >
                          {postData.channel}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted" suppressHydrationWarning>
                      Uploaded {getTimeAgo(postData.createdAt)}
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

            <div className="flex flex-wrap items-center gap-2">
              <LikeDislike postId={post.id} />
              <ShareButton title={postData.title} />
              {canEdit && (
                <m.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setShowEditModal(true)}
                  className="flex min-h-10 sm:min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-xs sm:text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
                >
                  <Pencil className="h-4 w-4 text-muted" aria-hidden="true" />
                  Edit
                </m.button>
              )}
            </div>
          </div>

          {/* Metadata Bar */}
          <div className="mt-4 rounded-xl border border-line bg-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs font-medium text-muted pb-3 border-b border-line">
              <div className="flex items-center gap-1.5 text-foreground font-semibold">
                <Eye className="h-4 w-4 text-accent" aria-hidden="true" />
                <span className="tabular-nums">{formatViews(postData.views)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-muted">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{formatDate(postData.createdAt)}</span>
                <span aria-hidden="true">·</span>
                <span suppressHydrationWarning>{getTimeAgo(postData.createdAt)}</span>
              </div>
              {postData.category && (
                <Link
                  href={`/?category=${postData.category.slug}`}
                  className="inline-flex min-h-7 items-center gap-1.5 rounded-md bg-accent-soft px-2.5 text-xs font-medium text-accent hover:opacity-80 transition-opacity"
                >
                  <Folder className="h-3 w-3" aria-hidden="true" />
                  <span>{postData.category.name}</span>
                </Link>
              )}
              <span className="text-muted text-xs tabular-nums">
                {images.length} {images.length === 1 ? "photo" : "photos"}
              </span>
            </div>

            {postData.description ? (
              <p className="mt-3 whitespace-pre-wrap text-sm text-foreground/90 leading-relaxed">
                {postData.description}
              </p>
            ) : (
              <p className="mt-3 text-xs italic text-muted">
                No description provided.
              </p>
            )}

            {tags.length > 0 && (
              <div className="mt-3.5 pt-3 border-t border-line flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/?tags=${tag.slug}`}
                    className="inline-flex min-h-8 items-center rounded-md border border-line bg-background px-2.5 text-xs font-medium text-muted hover:text-foreground hover:border-muted transition-colors"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {videos.length > 0 && (
          <div className="mt-6">
            <h2 className="mb-2.5 font-display text-sm font-semibold text-foreground">
              Also includes {videos.length} video{videos.length > 1 ? "s" : ""}
            </h2>
            <div className="flex flex-col gap-2">
              {videos.map((video) => (
                <Link
                  key={video.id}
                  href={`/watch?v=${post.slug || post.id}`}
                  className="flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5 hover:border-muted transition-colors min-w-0"
                >
                  <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-[#080d17]">
                    {video.thumbnailUrl ? (
                      <NextImage
                        src={video.thumbnailUrl}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-muted text-[10px]">
                        Video
                      </div>
                    )}
                  </div>
                  <span className="truncate text-xs sm:text-sm font-medium text-foreground">
                    {video.filename}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {recommendations.length > 0 && (
        <section className="mt-12 border-t border-line pt-8">
          <h2 className="mb-5 font-display text-lg sm:text-xl font-bold text-foreground">
            More to explore
          </h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
            {recommendations.map((rec) => (
              <MediaCard key={rec.id} post={rec} />
            ))}
          </div>
        </section>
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
