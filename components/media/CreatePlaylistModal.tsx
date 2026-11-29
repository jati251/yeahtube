"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Users, Lock, Globe } from "lucide-react";
import { useCreatePlaylistMutation } from "@/services/queries";
import { useToast } from "@/components/ui/Toast";
import { Playlist } from "@/types";
import { clsx } from "clsx";

interface CreatePlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (playlist: Playlist) => void;
}

export function CreatePlaylistModal({
  isOpen,
  onClose,
  onCreated,
}: CreatePlaylistModalProps) {
  const { addToast } = useToast();
  const [name, setName] = useState("");
  const [channel, setChannel] = useState<"public" | "private">("private");
  const [isPublic, setIsPublic] = useState(true);
  const [error, setError] = useState("");

  const createMutation = useCreatePlaylistMutation();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Playlist title is required.");
      return;
    }

    setError("");
    createMutation.mutate(
      { name: trimmed, channel, isPublic },
      {
        onSuccess: (resData) => {
          setName("");
          setChannel("private");
          setIsPublic(true);
          addToast("success", "Playlist created");
          onClose();
          if (onCreated) {
            onCreated(resData.playlist);
          }
        },
        onError: (err) => {
          const msg = err instanceof Error ? err.message : "Failed to create playlist";
          setError(msg);
          addToast("error", msg);
        },
      },
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Playlist" size="sm">
      <form onSubmit={handleCreate} className="space-y-5">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs font-medium text-red-600 dark:text-red-400"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="create-playlist-title"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2"
          >
            Playlist Title
          </label>
          <input
            id="create-playlist-title"
            type="text"
            placeholder="e.g. Favorite Gaming Moments"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
            className="min-h-11 w-full rounded-lg border border-line bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent transition-colors"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
            Channel Option
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setChannel("private")}
              className={clsx(
                "flex flex-col items-start rounded-lg border p-3 text-left transition-colors",
                channel === "private"
                  ? "border-accent bg-accent-soft/60 text-foreground"
                  : "border-line bg-background text-muted hover:border-muted",
              )}
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Lock className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                Private
              </span>
              <span className="mt-0.5 text-[11px] text-muted">
                Logged-in users
              </span>
            </button>

            <button
              type="button"
              onClick={() => setChannel("public")}
              className={clsx(
                "flex flex-col items-start rounded-lg border p-3 text-left transition-colors",
                channel === "public"
                  ? "border-emerald-500 bg-emerald-500/10 text-foreground"
                  : "border-line bg-background text-muted hover:border-muted",
              )}
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Globe className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                Public
              </span>
              <span className="mt-0.5 text-[11px] text-muted">
                All visitors
              </span>
            </button>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
            Sharing & Visibility
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setIsPublic(true)}
              className={clsx(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-semibold transition-colors",
                isPublic
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line bg-background text-muted hover:text-foreground",
              )}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Shared
            </button>
            <button
              type="button"
              onClick={() => setIsPublic(false)}
              className={clsx(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-semibold transition-colors",
                !isPublic
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line bg-background text-muted hover:text-foreground",
              )}
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Personal
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-muted">
            {isPublic
              ? "Shared playlists appear on your profile and can be viewed by others."
              : "Personal playlists are strictly private and only visible to you."}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-line">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-lg px-4 text-xs font-semibold text-muted hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim() || createMutation.isPending}
            className="min-h-10 rounded-lg bg-accent px-4 text-xs font-semibold text-on-accent hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {createMutation.isPending ? "Creating…" : "Create Playlist"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
