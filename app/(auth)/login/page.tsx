"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { YeahTubeIcon } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useLoginMutation } from "@/services/queries";

function getSafeRedirect(): string {
  if (typeof window === "undefined") return "/";
  const raw = new URLSearchParams(window.location.search).get("redirect") || "/";
  // Prevent open redirects: must be a relative path starting with single '/'
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return "/";
  }
  return raw;
}

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loginMutation = useLoginMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await loginMutation.mutateAsync({ username: trimmedUser, password });
      router.push(getSafeRedirect());
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-7 text-center">
          <Link
            href="/"
            aria-label="Back to YeahTube"
            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-line bg-surface hover:border-muted transition-colors"
          >
            <YeahTubeIcon size={38} />
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Welcome back<span className="text-accent">.</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Sign in to your account
          </p>
        </div>

        {/* Login form */}
        <form
          method="POST"
          action="/api/auth/login"
          onSubmit={handleSubmit}
          className="rounded-xl border border-line bg-surface p-6 sm:p-7"
        >
          <div className="space-y-4">
            <Input
              label="Username"
              name="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
              autoComplete="username"
              autoFocus
            />

            <div className="w-full">
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="block min-h-11 w-full rounded-lg border border-line bg-background pl-3.5 pr-11 py-2.5 text-sm text-foreground placeholder:text-muted hover:border-muted focus:border-accent transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md text-muted hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs font-medium text-red-600 dark:text-red-400"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              loading={loading}
              className="w-full"
              size="lg"
            >
              Sign In
            </Button>
          </div>
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          Only whitelisted users can access this application.
        </p>
      </div>
    </div>
  );
}
