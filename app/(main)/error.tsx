"use client";

import React, { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function MainLayoutError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Main layout error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20">
        <AlertCircle className="h-7 w-7" aria-hidden="true" />
      </div>

      <h2 className="font-display text-xl font-bold tracking-tight text-foreground mb-2">
        Unable to load content
      </h2>
      <p className="max-w-md text-xs sm:text-sm text-muted mb-6">
        There was a problem loading this page. Please try again.
      </p>

      <button
        type="button"
        onClick={() => reset()}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent transition-opacity hover:opacity-90"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}
