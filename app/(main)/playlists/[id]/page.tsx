import { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { MediaCard } from "@/components/media/MediaCard";
import { PlaylistDetailHeader } from "@/components/media/PlaylistDetailHeader";
import { getPlaylistDetails } from "@/lib/queries";
import { SITE_URL } from "@/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const playlistId = Number(id);
  if (!Number.isInteger(playlistId) || playlistId <= 0) {
    return { title: "Playlist Not Found" };
  }
  const user = await getCurrentUser();
  const { playlist, posts, author } = await getPlaylistDetails(playlistId, user?.id);

  if (!playlist) {
    return {
      title: "Playlist Not Found",
    };
  }

  const title = `${playlist.name} — Playlist`;
  const description = `Watch ${posts.length} curated ${posts.length === 1 ? "item" : "items"} in "${playlist.name}" by @${author?.username || "creator"} on YeahTube.`;
  const firstPost = posts.find((p) => Boolean(p.thumbnailUrl));
  const canonicalUrl = `${SITE_URL}/playlists/${playlist.id}`;
  const ogImageUrl = firstPost
    ? `${SITE_URL}/api/og?v=${encodeURIComponent(String(firstPost.slug || firstPost.id))}`
    : `${SITE_URL}/opengraph-image`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "YeahTube",
      type: "website",
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: firstPost ? "image/jpeg" : "image/png",
          alt: playlist.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: playlist.name }],
    },
  };
}

export default async function PlaylistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const playlistId = Number(id);
  if (!Number.isInteger(playlistId) || playlistId <= 0) {
    return (
      <div className="flex min-h-[50dvh] items-center justify-center px-4 text-center">
        <h1 className="font-display text-xl font-semibold text-foreground">Playlist not found</h1>
      </div>
    );
  }
  const user = await getCurrentUser();

  const { notFound, isPrivate, playlist, posts, author, likes, userLiked } =
    await getPlaylistDetails(playlistId, user?.id);

  if (notFound || !playlist) {
    return (
      <div className="flex min-h-[50dvh] items-center justify-center px-4 text-center">
        <h1 className="font-display text-xl font-semibold text-foreground">Playlist not found</h1>
      </div>
    );
  }

  if (isPrivate) {
    return (
      <div className="flex min-h-[50dvh] items-center justify-center px-4 text-center">
        <h1 className="font-display text-xl font-semibold text-foreground">This playlist is private</h1>
      </div>
    );
  }

  const canEdit = Boolean(user && user.id === playlist.userId);
  const siteUrl = SITE_URL;

  // Schema.org ItemList JSON-LD
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: playlist.name,
    description: `Playlist with ${posts.length} media items on YeahTube`,
    url: `${siteUrl}/playlists/${playlist.id}`,
    numberOfItems: posts.length,
    itemListElement: posts.map((p, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: p.title,
      url: `${siteUrl}/${p.mediaType === "video" ? "watch" : "view"}/${p.id}`,
      image: p.thumbnailUrl,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PlaylistDetailHeader
          playlist={playlist}
          authorUsername={author?.username}
          totalPosts={posts.length}
          totalLikes={likes}
          userLiked={userLiked}
          canEdit={canEdit}
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {posts.map((post) => (
            <MediaCard key={post.id} post={post} />
          ))}
        </div>

        {posts.length === 0 && (
          <div className="mt-12 text-center text-zinc-500">
            <p>This playlist is empty.</p>
          </div>
        )}
      </div>
    </>
  );
}
