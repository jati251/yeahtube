import "server-only";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  getUserProfile,
  getUserUploads,
  getUserPlaylists,
  getUserLikedVideos,
} from "@/lib/queries/users";
import { UserPageClient } from "./UserPageClient";
import { SITE_URL } from "@/constants";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const user = await getCurrentUser();
  const profile = await getUserProfile(username, user);

  if (!profile) {
    return {
      title: "User Not Found",
    };
  }

  const title = `@${profile.username}'s Channel`;
  const description = `Watch ${profile.uploadCount} ${profile.uploadCount === 1 ? "video" : "videos"} and ${profile.playlistCount} ${profile.playlistCount === 1 ? "playlist" : "playlists"} by @${profile.username} on YeahTube.`;
  const canonicalUrl = `${SITE_URL}/user/${encodeURIComponent(profile.username)}`;
  const ogImage = `${SITE_URL}/opengraph-image`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | YeahTube`,
      description,
      url: canonicalUrl,
      siteName: "YeahTube",
      type: "profile",
      images: [
        {
          url: ogImage,
          secureUrl: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | YeahTube`,
      description,
      images: [ogImage],
    },
  };
}

export default async function UserPage({ params }: Props) {
  const { username } = await params;
  const user = await getCurrentUser();

  const profile = await getUserProfile(username, user);
  if (!profile) {
    notFound();
  }

  const isOwner = Boolean(user && user.id === profile.id);

  // Fetch initial data for all 3 tabs
  const [uploadsData, playlists, likedData] = await Promise.all([
    getUserUploads(profile.id, user, 30, 0),
    getUserPlaylists(profile.id, isOwner, user),
    getUserLikedVideos(profile.id, user, 30, 0),
  ]);

  return (
    <UserPageClient
      profile={profile}
      isOwner={isOwner}
      viewerIsAdmin={user?.isAdmin ?? false}
      initialUploads={uploadsData.posts}
      initialUploadsTotal={uploadsData.total}
      initialPlaylists={playlists}
      initialLikedVideos={likedData.posts}
      initialLikedTotal={likedData.total}
    />
  );
}
