import "server-only";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUserWatchHistory } from "@/lib/queries";
import { FeedClient } from "../FeedClient";
import { Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?redirect=/history");
  }

  const finalPosts = await getUserWatchHistory(user.id);

  if (finalPosts.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-3.5 py-5 sm:px-6 sm:py-7 lg:px-10">
        <div className="mb-6 border-b border-line pb-5">
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Watch History<span className="text-accent">.</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted">
            Videos you have watched recently
          </p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface/50 px-4 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-base font-semibold text-foreground">
            No watch history yet
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-muted">
            Videos you watch will show up here so you can jump back in.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent hover:opacity-90 transition-opacity"
          >
            Browse feed
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mx-auto max-w-[1440px] px-3.5 pt-5 sm:px-6 sm:pt-7 lg:px-10">
        <div className="border-b border-line pb-5">
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Watch History<span className="text-accent">.</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted">
            {finalPosts.length} recently watched {finalPosts.length === 1 ? "item" : "items"}
          </p>
        </div>
      </div>
      <FeedClient
        isAdmin={user.isAdmin}
        initialPosts={finalPosts}
        initialTotal={finalPosts.length}
        initialPage={1}
        initialSort="newest"
        tags={[]}
        categories={[]}
        disableFilters={true}
      />
    </div>
  );
}
