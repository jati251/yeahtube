import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getTrendingPosts } from "@/lib/queries";
import { MediaCard } from "@/components/media/MediaCard";
import { Flame, TrendingUp } from "lucide-react";
import { SITE_URL } from "@/constants";

export const metadata: Metadata = {
  title: "Trending",
  description: "Discover the most popular and most liked videos on YeahTube right now.",
  alternates: {
    canonical: `${SITE_URL}/trending`,
  },
  openGraph: {
    title: "Trending on YeahTube",
    description: "Discover the most popular and most liked videos on YeahTube right now.",
    url: `${SITE_URL}/trending`,
    type: "website",
    siteName: "YeahTube",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Trending on YeahTube",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Trending on YeahTube",
    description: "Discover the most popular and most liked videos on YeahTube right now.",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

export const dynamic = "force-dynamic";

export default async function TrendingPage() {
  const user = await getCurrentUser();
  const trendingPosts = await getTrendingPosts(20, user);

  return (
    <div className="mx-auto max-w-[1680px] px-3.5 py-5 sm:px-6 sm:py-6 lg:px-7">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-accent">
          <Flame className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
            Trending
          </h1>
          <p className="text-xs sm:text-sm text-muted">
            Most liked videos and media right now
          </p>
        </div>
      </div>

      {trendingPosts.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-7 lg:grid-cols-3 2xl:grid-cols-4">
          {trendingPosts.map((post, index) => (
            <div key={post.id} className="relative">
              {index < 3 && (
                <div className="pointer-events-none absolute left-2 top-2 z-30 flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-on-accent shadow-md">
                  <Flame className="h-3 w-3 fill-current" aria-hidden="true" />
                  #{index + 1}
                </div>
              )}
              <MediaCard post={post} priority={index < 2} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-surface/60 px-4 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface text-accent">
            <TrendingUp className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-base font-bold text-foreground">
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
