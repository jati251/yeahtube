import { NextRequest, NextResponse } from "next/server";
import { login, setSessionCookie } from "@/lib/auth";
import { z } from "zod";
import { getClientIp, checkAuthRateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";

const loginSchema = z.object({
  username: z.string().min(1).max(50),
  password: z.string().min(1).max(128),
});

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);

    // Accept both JSON (JS) and form-encoded (no-JS fallback)
    const contentType = request.headers.get("content-type") || "";
    let rawUsername: unknown;
    let rawPassword: unknown;

    if (contentType.includes("application/x-www-form-urlencoded")) {
      const form = await request.formData();
      rawUsername = form.get("username") ?? "";
      rawPassword = form.get("password") ?? "";
    } else {
      const body = await request.json();
      rawUsername = body?.username;
      rawPassword = body?.password;
    }

    const parsed = loginSchema.safeParse({ username: rawUsername, password: rawPassword });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 400 },
      );
    }

    // Rate limit per IP + validated username (max 5 attempts per minute)
    const rateLimit = await checkAuthRateLimit(clientIp, parsed.data.username);
    if (!rateLimit.allowed) {
      return rateLimitExceededResponse(rateLimit.resetSeconds, "Too many login attempts. Please try again in a few moments.");
    }

    const result = await login(parsed.data.username, parsed.data.password);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 },
      );
    }

    await setSessionCookie(result.token);

    // For form-encoded (no-JS): redirect to home
    if (contentType.includes("application/x-www-form-urlencoded")) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    // For JSON (JS fetch): return success
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
