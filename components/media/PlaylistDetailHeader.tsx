"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Playlist } from "@/types";
import { PlaylistLikeButton } from "@/components/interactions/PlaylistLikeButton";
import { ShareButton } from "@/components/interactions/ShareButton";
import { EditPlaylistModal } from "./EditPlaylistModal";
import { Users, Lock, Globe, Pencil } from "lucide-react";

interface PlaylistDetailHeaderProps {
  playlist: Playlist;
  authorUsername?: string;
  totalPosts: number;
  totalLikes: number;
  userLiked: boolean;
  canEdit: boolean;
}

export function PlaylistDetailHeader({
  playlist,
  authorUsername,
  totalPosts,
  totalLikes,
  userLiked,
  canEdit,
}: PlaylistDetailHeaderProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const isPublic = Boolean(playlist.isPublic);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground break-words">
              {playlist.name}
            </h1>
            {canEdit && (
              <button
                type="button"
                onClick={() => setShowEditModal(true)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-hover transition-colors"
              >
                <Pencil className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                Edit
              </button>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs sm:text-sm text-muted">
            {authorUsername && (
              <span>
                By{" "}
                <Link
                  href={`/user/${authorUsername}`}
                  className="font-semibold text-foreground hover:text-accent transition-colors"
                >
                  @{authorUsername}
                </Link>
              </span>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {totalPosts} {totalPosts === 1 ? "item" : "items"}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              {playlist.channel === "public" ? (
                <>
                  <Globe className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Public</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  <span className="text-amber-600 dark:text-amber-400 font-medium">Private</span>
                </>
              )}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              {isPublic ? (
                <>
                  <Users className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Shared</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  <span>Personal</span>
                </>
              )}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ShareButton title={playlist.name} />
          {isPublic ? (
            <PlaylistLikeButton
              playlistId={playlist.id}
              initialLikes={totalLikes}
              initialUserLiked={userLiked}
            />
          ) : null}
        </div>
      </div>

      {canEdit && (
        <EditPlaylistModal
          playlist={playlist}
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  );
}
