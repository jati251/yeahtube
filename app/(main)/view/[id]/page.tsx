import "server-only";
import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPostDetail } from "@/lib/queries/posts";
import { ViewPageClient } from "./ViewPageClient";
import { RouteIdPageProps } from "@/types";
import { SITE_URL } from "@/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: RouteIdPageProps): Promise<Metadata> {
  const { id } = await params;
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return { title: "Post Not Found" };
  }
  const user = await getCurrentUser();
  const detail = await getPostDetail(postId, user);

  if (detail?.isPrivate) {
    return {
      title: "Private Photo Collection",
      description: "Sign in to YeahTube to view this collection.",
      robots: { index: false, follow: false },
      openGraph: {
        title: "Private Photo Collection | YeahTube",
        description: "Sign in to YeahTube to view this collection.",
        type: "website",
        siteName: "YeahTube",
        images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: "YeahTube" }],
      },
      twitter: {
        card: "summary_large_image",
        title: "Private Photo Collection | YeahTube",
        description: "Sign in to YeahTube to view this collection.",
        images: [`${SITE_URL}/opengraph-image`],
      },
    };
  }

  if (!detail || !detail.post) {
    return {
      title: "Post Not Found",
    };
  }

  const { post, images: galleryImages, tags } = detail;
  const rawDescription = post.description?.trim();
  const fallbackDesc = post.author
    ? `View "${post.title}" (${galleryImages.length} ${galleryImages.length === 1 ? "photo" : "photos"}) by @${post.author.username} on YeahTube.`
    : `View "${post.title}" photos on YeahTube.`;
  const description = (rawDescription || fallbackDesc).slice(0, 200);
  const siteUrl = SITE_URL;
  const canonicalViewUrl = `${siteUrl}/view/${post.id}`;
  const hasImage = galleryImages.length > 0;
  const ogImageUrl = hasImage
    ? `${siteUrl}/api/og?v=${post.id}`
    : `${siteUrl}/opengraph-image`;

  return {
    title: post.title,
    description,
    keywords: tags.map((t) => t.name),
    alternates: {
      canonical: canonicalViewUrl,
    },
    openGraph: {
      title: post.title,
      description,
      type: "article",
      url: canonicalViewUrl,
      siteName: "YeahTube",
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: hasImage ? "image/jpeg" : "image/png",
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

export default async function ViewPage({ params }: RouteIdPageProps) {
  const { id } = await params;
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) {
    notFound();
  }
  const user = await getCurrentUser();
  const detail = await getPostDetail(postId, user);

  if (detail?.isPrivate && !user) {
    redirect(`/login?redirect=/view/${id}`);
  }

  if (!detail || !detail.post || detail.images.length === 0) {
    notFound();
  }

  const { post, images: galleryImages, tags } = detail;
  const siteUrl = SITE_URL;

  // Google ImageGallery / ImageObject JSON-LD Schema for Google Images
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: post.title,
    description: post.description || `View ${post.title} photo gallery on YeahTube`,
    url: `${siteUrl}/view/${post.id}`,
    datePublished: new Date(post.createdAt).toISOString(),
    keywords: tags.map((t) => t.name).join(", "),
    image: galleryImages.map((img) => {
      const fullImageUrl = img.imageUrl?.startsWith("http")
        ? img.imageUrl
        : `${siteUrl}${img.imageUrl || img.thumbnailUrl}`;
      const fullThumbUrl = img.thumbnailUrl?.startsWith("http")
        ? img.thumbnailUrl
        : `${siteUrl}${img.thumbnailUrl || img.imageUrl}`;
      return {
        "@type": "ImageObject",
        contentUrl: fullImageUrl,
        thumbnailUrl: fullThumbUrl,
        width: img.width,
        height: img.height,
        name: post.title,
        description: post.description || post.title,
      };
    }),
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
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ViewPageClient
        key={detail.post.id}
        post={detail.post}
        canEdit={detail.canEdit}
        images={detail.images}
        videos={detail.videos}
        tags={detail.tags}
        recommendations={detail.recommendations}
      />
    </>
  );
}
