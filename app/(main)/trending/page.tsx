import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getTrendingPosts } from "@/lib/queries";
import { MediaCard } from "@/components/media/MediaCard";
import { TrendingUp } from "lucide-react";

export const metadata: Metadata = {
  title: "Trending - Yeahtube",
};

export const dynamic = "force-dynamic";

export default async function TrendingPage() {
  const user = await getCurrentUser();
  const trendingPosts = await getTrendingPosts(20, user);

  return (
    <div className="mx-auto max-w-[1440px] px-3.5 py-5 sm:px-6 sm:py-7 lg:px-10">
      <div className="mb-6 border-b border-line pb-5">
        <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Trending<span className="text-accent">.</span>
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-muted">
          Most liked videos and media right now
        </p>
      </div>

      {trendingPosts.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
          {trendingPosts.map((post, index) => (
            <div key={post.id} className="relative">
              <div className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tabular-nums text-muted">
                <span className={index < 3 ? "text-accent" : "text-muted"}>
                  #{String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <MediaCard post={post} priority={index < 2} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface/50 px-4 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <TrendingUp className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-base font-semibold text-foreground">
            No trending posts yet
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-muted">
            Liked content will appear here as activity grows.
          </p>
        </div>
      )}
    </div>
  );
}
