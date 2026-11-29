"use client";

import React, { useState } from "react";
import { Plus, Check, Globe, Lock, Users } from "lucide-react";
import {
  usePlaylistsQuery,
  useCreatePlaylistMutation,
  useSaveToPlaylistMutation,
} from "@/services/queries";
import { SaveToPlaylistProps } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { clsx } from "clsx";

export function SaveToPlaylist({ postId, onClose }: SaveToPlaylistProps) {
  const { addToast } = useToast();
  const [creating, setCreating] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [channel, setChannel] = useState<"public" | "private">("private");
  const [isPublic, setIsPublic] = useState(true);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data: playlistsData, isLoading: loading } = usePlaylistsQuery(postId);
  const playlists = playlistsData?.playlists || [];

  const createPlaylistMutation = useCreatePlaylistMutation();
  const saveToPlaylistMutation = useSaveToPlaylistMutation();

  const handleSaveToPlaylist = (playlistId: number, playlistName: string) => {
    saveToPlaylistMutation.mutate(
      { playlistId, postId, playlistName },
      {
        onSuccess: ({ playlistName: savedName }) => {
          setSuccessMessage(`Added to ${savedName}`);
          setTimeout(() => {
            setSuccessMessage(null);
            onClose();
          }, 1000);
        },
        onError: (err) => {
          addToast("error", err instanceof Error ? err.message : "Failed to save to playlist");
        },
      },
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPlaylistName.trim();
    if (!trimmed) return;
    createPlaylistMutation.mutate(
      { name: trimmed, channel, isPublic },
      {
        onSuccess: (resData) => {
          handleSaveToPlaylist(resData.playlist.id, resData.playlist.name);
          setNewPlaylistName("");
          setCreating(false);
        },
        onError: (err) => {
          addToast("error", err instanceof Error ? err.message : "Failed to create playlist");
        },
      },
    );
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Save to playlist" size="sm">
      {successMessage ? (
        <div className="py-8 text-center">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Check className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-foreground">{successMessage}</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="max-h-60 overflow-y-auto space-y-1">
            {loading ? (
              <div className="space-y-2 py-2">
                <div className="h-11 rounded-lg bg-line/60 animate-pulse" />
                <div className="h-11 rounded-lg bg-line/60 animate-pulse" />
              </div>
            ) : playlists.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">
                No playlists yet. Create your first one below.
              </p>
            ) : (
              playlists.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  disabled={pl.containsPost || saveToPlaylistMutation.isPending}
                  onClick={() => handleSaveToPlaylist(pl.id, pl.name)}
                  className={clsx(
                    "flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors text-left",
                    pl.containsPost
                      ? "bg-accent-soft/60 text-accent cursor-not-allowed"
                      : "text-foreground hover:bg-surface-hover",
                  )}
                >
                  <span className="font-medium truncate flex items-center gap-2 min-w-0">
                    <span className="truncate">{pl.name}</span>
                    {pl.containsPost && (
                      <span className="shrink-0 rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
                        Added
                      </span>
                    )}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted">
                    <span className={pl.channel === "public" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}>
                      {pl.channel === "public" ? "Public" : "Private"}
                    </span>
                    <span>·</span>
                    <span>{pl.isPublic ? "Shared" : "Personal"}</span>
                  </div>
                </button>
              ))
            )}
          </div>

          {!creating ? (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line bg-background px-4 text-xs font-semibold text-foreground hover:bg-surface-hover transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create new playlist
            </button>
          ) : (
            <form onSubmit={handleCreate} className="space-y-3 pt-3 border-t border-line">
              <input
                type="text"
                aria-label="New playlist name"
                placeholder="Playlist name"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                className="min-h-11 w-full rounded-lg border border-line bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent"
                autoFocus
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setChannel("private")}
                  className={clsx(
                    "flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors",
                    channel === "private"
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-line bg-background text-muted hover:text-foreground",
                  )}
                >
                  <Lock className="h-3.5 w-3.5 text-amber-500" />
                  Private
                </button>
                <button
                  type="button"
                  onClick={() => setChannel("public")}
                  className={clsx(
                    "flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors",
                    channel === "public"
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "border-line bg-background text-muted hover:text-foreground",
                  )}
                >
                  <Globe className="h-3.5 w-3.5 text-emerald-500" />
                  Public
                </button>
              </div>

              <label className="flex min-h-9 items-center gap-2 text-xs text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="h-4 w-4 rounded border-line accent-accent"
                />
                <span className="flex items-center gap-1.5 text-foreground">
                  <Users className="h-3.5 w-3.5 text-accent" />
                  Share on profile
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="min-h-10 rounded-lg px-3.5 text-xs font-medium text-muted hover:bg-surface-hover hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newPlaylistName.trim() || createPlaylistMutation.isPending}
                  className="min-h-10 rounded-lg bg-accent px-4 text-xs font-semibold text-on-accent hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {createPlaylistMutation.isPending ? "Creating…" : "Create"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </Modal>
  );
}
