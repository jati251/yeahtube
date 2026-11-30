import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { generateCsrfToken, CSRF_COOKIE_NAME } from "@/lib/csrf";

export const config = {
  matcher: [
    "/((?!api/upload|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|css|js|mjs|woff|woff2|ttf|map|txt|xml|json)$).*)",
  ],
};

function matchesAny(pathname: string, patterns: string[]): boolean {
  return patterns.some((pattern) => {
    if (pattern.endsWith("*")) {
      const prefix = pattern.slice(0, -1);
      return pathname === prefix || pathname.startsWith(prefix);
    }
    return pathname === pattern;
  });
}

const PUBLIC_ROUTES = [
  "/login",
  "/api/auth/login",
  "/api/auth/session",
  "/api/media/stream*",
  "/api/og*",
  "/api/oembed*",
  "/opengraph-image*",
  "/twitter-image*",
  "/icon*",
  "/manifest.webmanifest",
  "/",
  "/trending",
  "/shorts",
  "/watch*",
  "/view/*",
  "/embed*",
  "/user/*",
  "/playlists/*",
];

const PUBLIC_GET_API_ROUTES = [
  "/api/posts*",
  "/api/playlists*",
  "/api/search*",
  "/api/categories*",
  "/api/tags*",
  "/api/user/*",
  "/api/oembed*",
];

function isPublicRoute(pathname: string, method: string): boolean {
  if (matchesAny(pathname, PUBLIC_ROUTES)) return true;
  if (method === "GET" && matchesAny(pathname, PUBLIC_GET_API_ROUTES)) return true;
  if (method === "POST" && /^\/api\/posts\/\d+\/(view|history)$/.test(pathname)) return true;
  return false;
}

function finalizeResponse(
  request: NextRequest,
  response: NextResponse,
): NextResponse {
  if (!request.cookies.get(CSRF_COOKIE_NAME)) {
    response.cookies.set(CSRF_COOKIE_NAME, generateCsrfToken(), {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
  }

  const { pathname } = request.nextUrl;
  const isPublicSocialAsset =
    pathname.startsWith("/api/og") ||
    pathname.startsWith("/opengraph-image") ||
    pathname.startsWith("/twitter-image") ||
    pathname.startsWith("/icon") ||
    pathname === "/manifest.webmanifest";

  if (isPublicSocialAsset) {
    response.headers.set(
      "Cache-Control",
      "public, max-age=3600, stale-while-revalidate=86400",
    );
  } else if (!pathname.startsWith("/api/")) {
    response.headers.set(
      "Cache-Control",
      "private, no-cache, no-store, max-age=0, must-revalidate",
    );
  }

  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method;

  // Always strip client-supplied identity headers to prevent header spoofing
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("x-user-id");
  requestHeaders.delete("x-user-name");
  requestHeaders.delete("x-user-admin");

  // 1. Verify session JWT (fail closed if JWT_SECRET is missing)
  const sessionCookie = request.cookies.get("yeahtube_session");
  let sessionPayload: { sub: string; username: string; isAdmin: boolean } | null = null;

  if (sessionCookie && process.env.JWT_SECRET) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(sessionCookie.value, secret);
      sessionPayload = {
        sub: String(payload.sub),
        username: String(payload.username ?? ""),
        isAdmin: Boolean(payload.isAdmin),
      };
    } catch {
      sessionPayload = null;
    }
  }

  // 2. Redirect logged-in user away from /login
  if (pathname === "/login") {
    if (sessionPayload) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    return finalizeResponse(request, response);
  }

  // 3. Allow public routes (with sanitized headers)
  if (isPublicRoute(pathname, method)) {
    if (sessionPayload) {
      requestHeaders.set("x-user-id", sessionPayload.sub);
      requestHeaders.set("x-user-name", sessionPayload.username);
      requestHeaders.set("x-user-admin", String(sessionPayload.isAdmin));
    }
    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    return finalizeResponse(request, response);
  }

  // 4. Protect private routes: require session
  if (!sessionPayload) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return redirectToLogin(request);
  }

  // 5. Protect admin routes (/admin and /api/admin/*)
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (!sessionPayload.isAdmin) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Forbidden: Admin access required" },
          { status: 403 },
        );
      }
      return redirectToLogin(request);
    }
  }

  // 6. Attach verified user headers
  requestHeaders.set("x-user-id", sessionPayload.sub);
  requestHeaders.set("x-user-name", sessionPayload.username);
  requestHeaders.set("x-user-admin", String(sessionPayload.isAdmin));

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  return finalizeResponse(request, response);
}

function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}
