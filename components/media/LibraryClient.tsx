"use client";

import React, { useState } from "react";
import { PlaylistCard } from "@/components/media/PlaylistCard";
import { CreatePlaylistModal } from "@/components/media/CreatePlaylistModal";
import { Playlist } from "@/types";
import { ListVideo, Plus } from "lucide-react";

interface LibraryClientProps {
  initialPlaylists: Playlist[];
}

export function LibraryClient({ initialPlaylists }: LibraryClientProps) {
  const [playlists, setPlaylists] = useState<Playlist[]>(initialPlaylists);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handlePlaylistCreated = (newPlaylist: Playlist) => {
    setPlaylists((prev) => [newPlaylist, ...prev]);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3.5 py-5 sm:px-6 sm:py-7 lg:px-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Library<span className="text-accent">.</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted">
            Your personal and shared playlists
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex min-h-10 sm:min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-xs sm:text-sm font-semibold text-on-accent hover:opacity-90 active:scale-95 transition-all"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Playlist
        </button>
      </div>

      {playlists.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
          {playlists.map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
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
            Create your first playlist to organize your favorite videos and collections.
          </p>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Playlist
          </button>
        </div>
      )}

      <CreatePlaylistModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={handlePlaylistCreated}
      />
    </div>
  );
}
