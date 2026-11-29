"use client";

import React, { useState } from "react";
import { Film, ListVideo, Heart, Calendar, Plus, ShieldCheck } from "lucide-react";
import { MediaCard } from "@/components/media/MediaCard";
import { PlaylistCard } from "@/components/media/PlaylistCard";
import { CreatePlaylistModal } from "@/components/media/CreatePlaylistModal";
import { PostItem, Playlist } from "@/types";
import { UserProfileData } from "@/lib/queries/users";
import { clsx } from "clsx";
import { formatDate } from "@/utils";
import { api } from "@/lib/api-client";
import { useToast } from "@/components/ui/Toast";

interface UserPageClientProps {
  profile: UserProfileData;
  isOwner: boolean;
  viewerIsAdmin: boolean;
  initialUploads: PostItem[];
  initialUploadsTotal: number;
  initialPlaylists: Playlist[];
  initialLikedVideos: PostItem[];
  initialLikedTotal: number;
}

type TabType = "uploads" | "playlists" | "liked";

export function UserPageClient({
  profile,
  isOwner,
  viewerIsAdmin,
  initialUploads,
  initialUploadsTotal,
  initialPlaylists,
  initialLikedVideos,
  initialLikedTotal,
}: UserPageClientProps) {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabType>("uploads");

  const [uploads, setUploads] = useState<PostItem[]>(initialUploads);
  const [uploadsTotal, setUploadsTotal] = useState(initialUploadsTotal);
  const [uploadsPage, setUploadsPage] = useState(1);
  const [loadingUploads, setLoadingUploads] = useState(false);

  const [likedVideos, setLikedVideos] = useState<PostItem[]>(initialLikedVideos);
  const [likedTotal, setLikedTotal] = useState(initialLikedTotal);
  const [likedPage, setLikedPage] = useState(1);
  const [loadingLiked, setLoadingLiked] = useState(false);

  const [playlists, setPlaylists] = useState<Playlist[]>(initialPlaylists);
  const [showCreatePlaylistModal, setShowCreatePlaylistModal] = useState(false);

  const handlePlaylistCreated = (newPlaylist: Playlist) => {
    setPlaylists((prev) => [newPlaylist, ...prev]);
  };

  const handleLoadMoreUploads = async () => {
    if (loadingUploads) return;
    setLoadingUploads(true);
    try {
      const nextPage = uploadsPage + 1;
      const res = await api.get<{ posts: PostItem[]; total: number }>(
        `/api/user/${encodeURIComponent(profile.username)}?tab=uploads&page=${nextPage}&limit=30`,
      );
      if (res.posts.length > 0) {
        setUploads((prev) => [...prev, ...res.posts]);
        setUploadsPage(nextPage);
        setUploadsTotal(res.total);
      }
    } catch {
      addToast("error", "Failed to load more uploads");
    } finally {
      setLoadingUploads(false);
    }
  };

  const handleLoadMoreLiked = async () => {
    if (loadingLiked) return;
    setLoadingLiked(true);
    try {
      const nextPage = likedPage + 1;
      const res = await api.get<{ posts: PostItem[]; total: number }>(
        `/api/user/${encodeURIComponent(profile.username)}?tab=liked&page=${nextPage}&limit=30`,
      );
      if (res.posts.length > 0) {
        setLikedVideos((prev) => [...prev, ...res.posts]);
        setLikedPage(nextPage);
        setLikedTotal(res.total);
      }
    } catch {
      addToast("error", "Failed to load more liked videos");
    } finally {
      setLoadingLiked(false);
    }
  };

  return (
    <div className="min-h-dvh">
      {/* Profile Header */}
      <div className="border-b border-line bg-surface/60 pt-6 pb-0 sm:pt-8">
        <div className="mx-auto max-w-[1440px] px-3.5 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5">
            {/* Avatar */}
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl border border-line bg-accent-soft text-2xl sm:text-3xl font-bold text-accent">
              {profile.username.charAt(0).toUpperCase()}
            </div>

            {/* Profile Details */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground truncate">
                  @{profile.username}
                </h1>
                {isOwner && (
                  <span className="inline-flex items-center rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                    You
                  </span>
                )}
                {viewerIsAdmin && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    Admin
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Joined {formatDate(profile.createdAt)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-foreground tabular-nums">
                  {profile.uploadCount} {profile.uploadCount === 1 ? "video" : "videos"}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-foreground tabular-nums">
                  {profile.playlistCount} {profile.playlistCount === 1 ? "playlist" : "playlists"}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Channel sections"
            className="mt-6 flex items-center gap-5 sm:gap-7 overflow-x-auto scrollbar-none"
          >
            {(
              [
                { id: "uploads", label: "Videos", count: uploadsTotal, Icon: Film },
                { id: "playlists", label: "Playlists", count: playlists.length, Icon: ListVideo },
                { id: "liked", label: "Liked", count: likedTotal, Icon: Heart },
              ] as const
            ).map(({ id, label, count, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={clsx(
                    "relative flex min-h-11 shrink-0 items-center gap-2 pb-3 pt-1 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap",
                    active ? "text-foreground font-semibold" : "text-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                  <span
                    className={clsx(
                      "rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                      active ? "bg-accent-soft text-accent" : "bg-background text-muted",
                    )}
                  >
                    {count}
                  </span>
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="mx-auto max-w-[1440px] px-3.5 py-6 sm:px-6 sm:py-8 lg:px-10">
        {activeTab === "uploads" && (
          <div>
            {uploads.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
                  {uploads.map((post) => (
                    <MediaCard key={post.id} post={post} />
                  ))}
                </div>

                {uploads.length < uploadsTotal && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={handleLoadMoreUploads}
                      disabled={loadingUploads}
                      className="min-h-11 rounded-lg border border-line bg-surface px-6 text-sm font-medium text-foreground hover:bg-surface-hover transition-colors disabled:opacity-50"
                    >
                      {loadingUploads ? "Loading…" : "Load More Videos"}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface/50 px-4 py-16 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Film className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="font-display text-base font-semibold text-foreground">
                  No videos uploaded yet
                </h2>
                <p className="mt-1 max-w-sm text-xs sm:text-sm text-muted">
                  {isOwner
                    ? "You haven't uploaded any videos yet. Click Upload to get started."
                    : `@${profile.username} hasn't uploaded any public videos yet.`}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "playlists" && (
          <div>
            {isOwner && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base sm:text-lg font-semibold text-foreground">
                    Your Playlists
                  </h2>
                  <p className="text-xs text-muted">
                    Manage your personal and shared collections.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreatePlaylistModal(true)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-semibold text-on-accent hover:opacity-90 active:scale-95 transition-all"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New Playlist
                </button>
              </div>
            )}

            {playlists.length > 0 ? (
              <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
                {playlists.map((pl) => (
                  <PlaylistCard key={pl.id} playlist={pl} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface/50 px-4 py-16 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <ListVideo className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="font-display text-base font-semibold text-foreground">
                  No playlists yet
                </h2>
                <p className="mt-1 max-w-sm text-xs sm:text-sm text-muted">
                  {isOwner
                    ? "Organize your favorite videos into playlists."
                    : `@${profile.username} doesn't have any public playlists.`}
                </p>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => setShowCreatePlaylistModal(true)}
                    className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-on-accent hover:opacity-90 transition-opacity"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Create Playlist
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "liked" && (
          <div>
            {likedVideos.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
                  {likedVideos.map((post) => (
                    <MediaCard key={post.id} post={post} />
                  ))}
                </div>

                {likedVideos.length < likedTotal && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={handleLoadMoreLiked}
                      disabled={loadingLiked}
                      className="min-h-11 rounded-lg border border-line bg-surface px-6 text-sm font-medium text-foreground hover:bg-surface-hover transition-colors disabled:opacity-50"
                    >
                      {loadingLiked ? "Loading…" : "Load More Liked Videos"}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface/50 px-4 py-16 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Heart className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="font-display text-base font-semibold text-foreground">
                  No liked videos
                </h2>
                <p className="mt-1 max-w-sm text-xs sm:text-sm text-muted">
                  {isOwner
                    ? "Videos you like will appear here for quick access."
                    : `@${profile.username} hasn't liked any public videos yet.`}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {isOwner && (
        <CreatePlaylistModal
          isOpen={showCreatePlaylistModal}
          onClose={() => setShowCreatePlaylistModal(false)}
          onCreated={handlePlaylistCreated}
        />
      )}
    </div>
  );
}
