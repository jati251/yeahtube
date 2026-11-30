"use client";

import React from "react";
import Link from "next/link";
import NextImage from "next/image";
import { Film, Eye, HardDrive } from "lucide-react";
import { formatBytes, formatDuration } from "@/lib/media-utils";
import { TopVideoItem } from "@/types";

interface TopVideosGridProps {
  videos: TopVideoItem[];
}

function TopVideoRow({ video, index }: { video: TopVideoItem; index: number }) {
  const href =
    video.mediaType === "image"
      ? `/view/${video.postId}`
      : `/watch?v=${video.slug || video.postId}`;

  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-2xl border border-line/80 bg-surface/70 p-2.5 hover:border-accent/50 hover:bg-surface-hover/70 transition-all"
    >
      <span className="w-6 text-center font-mono text-xs font-bold tabular-nums text-muted group-hover:text-accent shrink-0">
        #{index + 1}
      </span>

      <div className="relative aspect-video w-20 sm:w-24 shrink-0 overflow-hidden rounded-xl bg-background">
        {video.thumbnailUrl ? (
          <NextImage
            src={video.thumbnailUrl}
            alt={video.postTitle}
            fill
            sizes="96px"
            className="object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted">
            <Film className="h-4 w-4" />
          </div>
        )}

        {video.duration != null && video.duration > 0 && (
          <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[9px] font-semibold tabular-nums text-white leading-none">
            {formatDuration(video.duration)}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3
          className="truncate text-sm font-semibold text-foreground group-hover:text-accent transition-colors leading-snug"
          title={video.postTitle}
        >
          {video.postTitle}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-accent/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-accent shrink-0">
            <HardDrive className="h-3 w-3 shrink-0" aria-hidden="true" />
            {formatBytes(video.fileSize)}
          </span>
          {video.views !== undefined && (
            <span className="inline-flex items-center gap-1 text-xs text-muted tabular-nums">
              <Eye className="h-3 w-3" aria-hidden="true" />
              {video.views.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function TopVideosGrid({ videos }: TopVideosGridProps) {
  if (!videos || videos.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Top 10 Largest Media Files
        </h2>
        <span className="text-xs text-muted">Ranked by file size</span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {videos.map((video, index) => (
          <TopVideoRow
            key={video.id ?? `${video.postId}-${index}`}
            video={video}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}
