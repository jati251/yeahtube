/**
 * YeahTube — S3/MinIO Storage Client
 *
 * Provides a configured S3 client for MinIO storage.
 * All file operations (upload, download, delete, streaming) go through this module.
 *
 * ⚠️ IMPORTANT: All config is LAZY — validated only when getS3Client() or
 * getStorageConfig() is called, NOT at module import time. This allows
 * `next build` to collect page data without S3 env vars being present
 * (they're only available at runtime via --env-file in Docker).
 *
 * Bucket structure:
 *   yeahtube/
 *   ├── uploads/
 *   │   ├── videos/
 *   │   └── images/
 *   ├── thumbnails/
 *   └── processed/
 */

import { S3Client } from "@aws-sdk/client-s3";
import http from "http";
import https from "https";
import { NodeHttpHandler } from "@smithy/node-http-handler";

// ── Helpers ───────────────────────────────────────────────────────

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

// ── Lazy Configuration ────────────────────────────────────────────
// NOT a module-level constant — validated only when explicitly called.

interface StorageConfig {
  endpoint: string;
  region: string;
  bucket: string;
  accessKey: string;
  secretKey: string;
  forcePathStyle: boolean;
}

let cachedConfig: StorageConfig | null = null;

export function getStorageConfig(): StorageConfig {
  if (!cachedConfig) {
    cachedConfig = {
      endpoint: requireEnv("S3_ENDPOINT"),
      region: requireEnv("S3_REGION"),
      bucket: requireEnv("S3_BUCKET"),
      accessKey: requireEnv("S3_ACCESS_KEY"),
      secretKey: requireEnv("S3_SECRET_KEY"),
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    };
  }
  return cachedConfig;
}

// ── S3 Client (singleton) ────────────────────────────────────────

let s3Client: S3Client | null = null;

export function getS3Client(): S3Client {
  if (!s3Client) {
    const config = getStorageConfig();
    s3Client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      credentials: {
        accessKeyId: config.accessKey,
        secretAccessKey: config.secretKey,
      },
      forcePathStyle: config.forcePathStyle,
      requestHandler: new NodeHttpHandler({
        httpAgent: new http.Agent({
          keepAlive: true,
          maxSockets: 50,
        }),
        httpsAgent: new https.Agent({
          keepAlive: true,
          maxSockets: 50,
          rejectUnauthorized: process.env.S3_TLS_REJECT_UNAUTHORIZED !== "0",
        }),
      }),
    });
  }
  return s3Client;
}

// ── Bucket key helpers ───────────────────────────────────────────

export const StoragePaths = {
  /** Raw uploaded videos */
  uploadVideo(filename: string): string {
    return `uploads/videos/${filename}`;
  },

  /** Raw uploaded images */
  uploadImage(filename: string): string {
    return `uploads/images/${filename}`;
  },

  /** Generated thumbnails (WebP, 400px) */
  thumbnail(filename: string): string {
    return `thumbnails/${filename}`;
  },

  /** Generated video previews (short mp4) */
  preview(filename: string): string {
    return `previews/${filename}`;
  },

  /** Processed/transcoded files */
  processed(filename: string): string {
    return `processed/${filename}`;
  },
} as const;

// ── Public URL builder ───────────────────────────────────────────

/**
 * Builds a public URL for an object in the bucket.
 * Uses lazy config — safe to import at build time.
 */
export function getStorageUrl(key: string): string {
  const { endpoint, bucket } = getStorageConfig();
  return `${endpoint}/${bucket}/${key}`;
}

/**
 * Builds a pre-signed URL for an object in the bucket.
/**
 * Returns a media URL for an object via the /api/media/stream route.
 *
 * Using /api/media/stream handles direct S3 fetching with proper MIME types,
 * range requests, immutable caching, and avoids AWS SigV4 presigned URL
 * expiration/host mismatch issues when caching in Redis or proxying.
 */
export async function getPresignedUrl(key: string): Promise<string> {
  return getStreamUrl(key);
}

/**
 * Returns a streaming/asset URL for a media object via the /api/media/stream route.
 */
export function getStreamUrl(key: string): string {
  return `/api/media/stream?key=${encodeURIComponent(key)}`;
}
