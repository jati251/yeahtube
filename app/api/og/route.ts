import { NextRequest } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { eq, or, asc } from "drizzle-orm";
import sharp from "sharp";
import { getDb, schema } from "@/db";
import { getS3Client, getStorageConfig } from "@/lib/storage";

export const dynamic = "force-dynamic";

async function streamToBuffer(body: unknown): Promise<Buffer> {
  if (!body) throw new Error("Empty S3 body");
  if (
    typeof body === "object" &&
    "transformToByteArray" in body &&
    typeof (body as { transformToByteArray: () => Promise<Uint8Array> }).transformToByteArray === "function"
  ) {
    const bytes = await (body as { transformToByteArray: () => Promise<Uint8Array> }).transformToByteArray();
    return Buffer.from(bytes);
  }
  const chunks: Buffer[] = [];
  for await (const chunk of body as AsyncIterable<Uint8Array | string>) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

async function resolvePublicPostThumbnailKey(target: string): Promise<string | null> {
  const db = getDb();
  const numericVal = Number(target);
  const isNumeric =
    Number.isInteger(numericVal) && numericVal > 0 && String(numericVal) === target.trim();

  const [post] = await db
    .select({
      id: schema.posts.id,
      channel: schema.posts.channel,
    })
    .from(schema.posts)
    .where(
      isNumeric
        ? or(eq(schema.posts.id, numericVal), eq(schema.posts.slug, target))
        : eq(schema.posts.slug, target),
    )
    .limit(1);

  if (!post || post.channel !== "public") {
    return null;
  }

  const mediaRows = await db
    .select({
      mediaType: schema.media.mediaType,
      thumbnailKey: schema.media.thumbnailKey,
      storageKey: schema.media.storageKey,
    })
    .from(schema.media)
    .where(eq(schema.media.postId, post.id))
    .orderBy(asc(schema.media.orderIndex));

  for (const row of mediaRows) {
    if (row.thumbnailKey) return row.thumbnailKey;
    if (row.mediaType === "image" && row.storageKey) return row.storageKey;
  }

  return null;
}

async function buildFallbackOgJpeg(): Promise<Buffer> {
  const svg = `
    <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#090b10" />
          <stop offset="55%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="#0c2742" />
        </linearGradient>
        <linearGradient id="badge" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#1d4ed8" />
          <stop offset="52%" stop-color="#2563eb" />
          <stop offset="100%" stop-color="#06b6d4" />
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)" />
      <g transform="translate(540, 215)">
        <rect width="120" height="120" rx="32" fill="url(#badge)" />
        <path d="M32 34H49L62 57L53 73L32 34Z" fill="#ffffff" />
        <path d="M88 34H71L53 67V88H67V70L88 34Z" fill="#bae6fd" />
        <path d="M53 67L67 70V88H53V67Z" fill="#ffffff" />
      </g>
      <text x="600" y="405" text-anchor="middle" fill="#f1f5f9" font-family="system-ui, -apple-system, sans-serif" font-size="52" font-weight="800" letter-spacing="-1">
        YeahTube
      </text>
      <text x="600" y="452" text-anchor="middle" fill="#94a3b8" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="500">
        Watch, share, and collect videos &amp; playlists
      </text>
    </svg>
  `;

  return sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
}

async function generateOgBuffer(target: string | null): Promise<Buffer> {
  if (!target) {
    return buildFallbackOgJpeg();
  }

  try {
    const thumbKey = await resolvePublicPostThumbnailKey(target);
    if (!thumbKey) {
      return buildFallbackOgJpeg();
    }

    const s3 = getS3Client();
    const { bucket } = getStorageConfig();
    const s3Res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: thumbKey }));
    const rawBuffer = await streamToBuffer(s3Res.Body);

    // Build 1200x630 ambient-framed JPEG so any aspect ratio (16:9 or 9:16 Shorts) renders cleanly
    const [blurredBg, foreground] = await Promise.all([
      sharp(rawBuffer)
        .rotate()
        .resize(1200, 630, { fit: "cover", position: "center" })
        .blur(26)
        .modulate({ brightness: 0.42, saturation: 1.15 })
        .toBuffer(),
      sharp(rawBuffer)
        .rotate()
        .resize(1200, 630, {
          fit: "inside",
          withoutEnlargement: false,
        })
        .toBuffer(),
    ]);

    return await sharp(blurredBg)
      .composite([{ input: foreground, gravity: "center" }])
      .jpeg({ quality: 86, mozjpeg: true })
      .toBuffer();
  } catch (err) {
    console.warn("[OG] Falling back to default card:", err);
    return buildFallbackOgJpeg();
  }
}

export async function GET(request: NextRequest) {
  const target = request.nextUrl.searchParams.get("v") || request.nextUrl.searchParams.get("post");
  const buffer = await generateOgBuffer(target);

  return new Response(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(buffer.length),
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      "Access-Control-Allow-Origin": "*",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function HEAD() {
  return new Response(null, {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
