import "server-only";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPostDetail } from "@/lib/queries/posts";
import { formatDurationISO } from "@/utils";
import { WatchPageClient } from "./[id]/WatchPageClient";
import { SITE_URL } from "@/constants";

export const dynamic = "force-dynamic";

interface WatchQueryPageProps {
  searchParams: Promise<{ v?: string; id?: string }>;
}

export async function generateMetadata({ searchParams }: WatchQueryPageProps): Promise<Metadata> {
  const { v, id } = await searchParams;
  const targetIdOrSlug = v || id;
  if (!targetIdOrSlug) {
    return {
      title: "Video Not Found",
    };
  }

  const user = await getCurrentUser();
  let channelPref: string | undefined = undefined;
  if (user) {
    const cookieStore = await cookies();
    if (cookieStore.get("show-public-posts")?.value === "false") {
      channelPref = "private";
    }
  }
  const detail = await getPostDetail(targetIdOrSlug, user, channelPref);

  if (detail?.isPrivate) {
    return {
      title: "Private Video",
      description: "Sign in to YeahTube to watch this video.",
      robots: { index: false, follow: false },
      openGraph: {
        title: "Private Video | YeahTube",
        description: "Sign in to YeahTube to watch this video.",
        type: "website",
        siteName: "YeahTube",
        images: [
          {
            url: `${SITE_URL}/opengraph-image`,
            secureUrl: `${SITE_URL}/opengraph-image`,
            width: 1200,
            height: 630,
            alt: "YeahTube",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: "Private Video | YeahTube",
        description: "Sign in to YeahTube to watch this video.",
        images: [`${SITE_URL}/opengraph-image`],
      },
    };
  }

  if (!detail || !detail.post) {
    return {
      title: "Video Not Found",
    };
  }

  const { post, videos, tags } = detail;
  const rawDescription = post.description?.trim();
  const fallbackDesc = post.author
    ? `Watch "${post.title}" by @${post.author.username} on YeahTube${post.views ? ` · ${post.views.toLocaleString()} views` : ""}.`
    : `Watch "${post.title}" on YeahTube.`;
  const description = (rawDescription || fallbackDesc).slice(0, 200);

  const siteUrl = SITE_URL;
  const canonicalWatchUrl = `${siteUrl}/watch?v=${post.slug || post.id}`;
  const hasThumbnail = Boolean(videos[0]?.thumbnailUrl);
  const ogImageUrl = hasThumbnail
    ? `${siteUrl}/api/og?v=${encodeURIComponent(String(post.slug || post.id))}`
    : `${siteUrl}/opengraph-image`;

  return {
    title: post.title,
    description,
    keywords: tags.map((t) => t.name),
    alternates: {
      canonical: canonicalWatchUrl,
    },
    openGraph: {
      title: post.title,
      description,
      type: "website",
      url: canonicalWatchUrl,
      siteName: "YeahTube",
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: hasThumbnail ? "image/jpeg" : "image/png",
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: post.title }],
    },
  };
}

export default async function WatchPage({ searchParams }: WatchQueryPageProps) {
  const { v, id } = await searchParams;
  const targetIdOrSlug = v || id;

  if (!targetIdOrSlug) {
    redirect("/");
  }

  const user = await getCurrentUser();
  let channelPref: string | undefined = undefined;
  if (user) {
    const cookieStore = await cookies();
    if (cookieStore.get("show-public-posts")?.value === "false") {
      channelPref = "private";
    }
  }
  const detail = await getPostDetail(targetIdOrSlug, user, channelPref);

  if (detail?.isPrivate && !user) {
    redirect(`/login?redirect=/watch?v=${targetIdOrSlug}`);
  }

  if (!detail || !detail.post || detail.videos.length === 0) {
    notFound();
  }

  const { post, videos, tags } = detail;
  const primaryVideo = videos[0];
  const siteUrl = SITE_URL;
  const watchUrl = `${siteUrl}/watch?v=${post.slug || post.id}`;

  // Google VideoObject JSON-LD Schema (Compliant with Google Video Search Rich Snippets)
  const absoluteThumbnails = videos
    .map((v) => v.thumbnailUrl)
    .filter(Boolean)
    .map((thumb) => (thumb!.startsWith("http") ? thumb! : `${siteUrl}${thumb}`));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: post.title,
    description: post.description || `Watch ${post.title} on YeahTube`,
    thumbnailUrl: absoluteThumbnails.length > 0 ? absoluteThumbnails : [`${siteUrl}/icon`],
    uploadDate: new Date(post.createdAt).toISOString(),
    duration: formatDurationISO(primaryVideo?.duration) || "PT0S",
    contentUrl: primaryVideo?.streamUrl
      ? primaryVideo.streamUrl.startsWith("http")
        ? primaryVideo.streamUrl
        : `${siteUrl}${primaryVideo.streamUrl}`
      : undefined,
    embedUrl: watchUrl,
    interactionStatistic: [
      {
        "@type": "InteractionCounter",
        interactionType: { "@type": "WatchAction" },
        userInteractionCount: post.views || 0,
      },
    ],
    author: post.author
      ? {
          "@type": "Person",
          name: post.author.username,
          url: `${siteUrl}/user/${post.author.username}`,
        }
      : undefined,
    publisher: {
      "@type": "Organization",
      name: "YeahTube",
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/icon`,
      },
    },
    isFamilyFriendly: true,
    keywords: tags.map((t) => t.name).join(", "),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <WatchPageClient
        key={detail.post.id}
        post={detail.post}
        canEdit={detail.canEdit}
        videos={detail.videos}
        images={detail.images}
        tags={detail.tags}
        recommendations={detail.recommendations}
      />
    </>
  );
}
