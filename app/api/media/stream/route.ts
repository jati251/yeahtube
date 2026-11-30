import { NextRequest } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { Readable } from "stream";
import { eq, or } from "drizzle-orm";
import { getS3Client, getStorageConfig } from "@/lib/storage";
import { getDb, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";

const MIME_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mkv: "video/x-matroska",
  avi: "video/x-msvideo",
  mov: "video/quicktime",
  m4v: "video/mp4",
  ogv: "video/ogg",
  ts: "video/mp2t",
  m3u8: "application/vnd.apple.mpegurl",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

function getContentType(key: string): string {
  const ext = key.split(".").pop()?.toLowerCase() ?? "";
  return MIME_TYPES[ext] ?? "application/octet-stream";
}

export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("key");

  if (!key) {
    return new Response("Missing 'key' query parameter", { status: 400 });
  }

  let decodedKey: string;
  try {
    decodedKey = decodeURIComponent(key).trim();
  } catch {
    return new Response("Malformed key parameter", { status: 400 });
  }

  // Strict S3 key validation to prevent Path Traversal, Null Byte injection, and SSRF
  if (
    !decodedKey ||
    decodedKey.includes("\0") ||
    decodedKey.includes("..") ||
    decodedKey.startsWith("/") ||
    decodedKey.startsWith("\\") ||
    !/^[a-zA-Z0-9_\-\.\/]+$/.test(decodedKey)
  ) {
    return new Response("Invalid key parameter", { status: 400 });
  }

  // Verify authorization against post channel visibility
  const db = getDb();
  const [record] = await db
    .select({
      channel: schema.posts.channel,
      userId: schema.posts.userId,
    })
    .from(schema.media)
    .innerJoin(schema.posts, eq(schema.media.postId, schema.posts.id))
    .where(
      or(
        eq(schema.media.storageKey, decodedKey),
        eq(schema.media.thumbnailKey, decodedKey),
        eq(schema.media.previewKey, decodedKey),
      ),
    )
    .limit(1);

  if (!record) {
    return new Response("Object not found", { status: 404 });
  }

  const isPrivateMedia = record.channel === "private";
  if (isPrivateMedia) {
    const user = await getCurrentUser();
    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }
    if (!user.isAdmin && user.id !== record.userId) {
      return new Response("Forbidden", { status: 403 });
    }
  }

  const s3 = getS3Client();
  const { bucket } = getStorageConfig();
  const rangeHeader = request.headers.get("range") ?? undefined;

  if (request.signal.aborted) {
    return new Response(null, { status: 499 });
  }

  try {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: decodedKey,
      Range: rangeHeader,
    });

    const s3Response = await s3.send(command, {
      abortSignal: request.signal,
    });

    if (!s3Response.Body) {
      return new Response("Object not found", { status: 404 });
    }

    const contentType = s3Response.ContentType ?? getContentType(decodedKey);
    const contentLength = s3Response.ContentLength;

    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Accept-Ranges": "bytes",
      "Cache-Control": isPrivateMedia
        ? "private, max-age=3600"
        : "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      ...(isPrivateMedia ? {} : { "Access-Control-Allow-Origin": "*" }),
    };

    if (s3Response.ETag) headers["ETag"] = s3Response.ETag;
    if (s3Response.LastModified) {
      headers["Last-Modified"] = s3Response.LastModified.toUTCString();
    }
    if (contentLength !== undefined) {
      headers["Content-Length"] = String(contentLength);
    }
    if (s3Response.ContentRange) {
      headers["Content-Range"] = s3Response.ContentRange;
    }

    const status = rangeHeader ? 206 : 200;
    const streamBody = s3Response.Body;
    const webStream =
      streamBody &&
      "transformToWebStream" in streamBody &&
      typeof streamBody.transformToWebStream === "function"
        ? (streamBody.transformToWebStream as () => ReadableStream)()
        : Readable.toWeb(streamBody as Readable);

    return new Response(webStream as unknown as BodyInit, {
      status,
      headers,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.name === "NoSuchKey") {
        return new Response("Object not found", { status: 404 });
      }
      if (error.name === "AbortError" || request.signal.aborted) {
        return new Response(null, { status: 499 });
      }
    }
    throw error;
  }
}
