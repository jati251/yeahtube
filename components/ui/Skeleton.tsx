import React from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-surface ${className}`} />;
}

export function MediaCardSkeleton() {
  return (
    <div className="flex flex-col" aria-hidden="true">
      <div className="aspect-video w-full rounded-xl sm:rounded-2xl bg-surface animate-pulse" />
      <div className="mt-2 sm:mt-3 flex items-start gap-2 sm:gap-3">
        <div className="h-7 w-7 sm:h-9 sm:w-9 shrink-0 rounded-lg sm:rounded-xl bg-surface animate-pulse" />
        <div className="flex-1 space-y-1.5 sm:space-y-2 pt-0.5">
          <div className="h-3.5 sm:h-4 w-11/12 rounded-md bg-surface animate-pulse" />
          <div className="h-3.5 sm:h-4 w-2/3 rounded-md bg-surface animate-pulse" />
          <div className="h-2.5 sm:h-3 w-1/2 rounded-md bg-surface/80 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export function MediaListItemSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex items-start gap-3 sm:gap-5 border-b border-line py-4 animate-pulse"
    >
      <div className="aspect-video w-32 sm:w-48 shrink-0 rounded-xl bg-surface" />
      <div className="flex flex-1 flex-col justify-between self-stretch gap-2 py-0.5 min-w-0">
        <div className="space-y-2">
          <div className="h-4 w-4/5 rounded-md bg-surface" />
          <div className="h-3 w-1/2 rounded-md bg-surface/80" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-16 rounded bg-surface/70" />
          <div className="h-3 w-12 rounded bg-surface/70" />
        </div>
      </div>
    </div>
  );
}
