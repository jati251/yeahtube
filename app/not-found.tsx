import Link from "next/link";
import { Film, Home, TrendingUp } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-surface text-accent">
        <Film className="h-8 w-8" aria-hidden="true" />
      </div>

      <span className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">
        404 Not Found
      </span>
      <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-2.5">
        Media page does not exist
      </h1>
      <p className="max-w-md text-sm text-muted mb-7">
        The video, playlist, or page you are looking for might have been deleted, moved, or is private.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:opacity-90 active:scale-95 transition-all"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Back to Feed
        </Link>
        <Link
          href="/trending"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-5 text-sm font-semibold text-foreground hover:bg-surface-hover active:scale-95 transition-all"
        >
          <TrendingUp className="h-4 w-4" aria-hidden="true" />
          Explore Trending
        </Link>
      </div>
    </div>
  );
}
