"use client";

import React, { useState, useCallback } from "react";
import { Share2, Check, Copy, Code, MessageCircle, Send } from "lucide-react";
import { clsx } from "clsx";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { m } from "framer-motion";

function XIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

interface ShareButtonProps {
  title: string;
  url?: string;
  description?: string;
  currentTime?: number;
  className?: string;
  variant?: "pill" | "icon" | "ghost";
}

export function ShareButton({
  title,
  url,
  description,
  currentTime,
  className = "",
  variant = "pill",
}: ShareButtonProps) {
  const { addToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [includeTimestamp, setIncludeTimestamp] = useState(false);

  const getShareUrl = useCallback(() => {
    if (typeof window === "undefined") return url || "";
    const base = url || window.location.href;
    if (includeTimestamp && currentTime && currentTime > 1) {
      const urlObj = new URL(base, window.location.origin);
      urlObj.searchParams.set("t", Math.floor(currentTime).toString());
      return urlObj.toString();
    }
    return base;
  }, [url, includeTimestamp, currentTime]);

  const handleShareClick = async () => {
    const finalUrl = getShareUrl();

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text: description || title,
          url: finalUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }

    setIsOpen(true);
  };

  const handleCopyLink = async () => {
    const finalUrl = getShareUrl();
    try {
      await navigator.clipboard.writeText(finalUrl);
      setCopied(true);
      addToast("success", "Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      addToast("error", "Failed to copy link");
    }
  };

  const handleCopyEmbed = async () => {
    const finalUrl = getShareUrl();
    let embedSrc = finalUrl;
    try {
      const parsed = new URL(finalUrl);
      const v = parsed.searchParams.get("v") || parsed.searchParams.get("id");
      if (v) {
        embedSrc = `${parsed.origin}/embed/${v}`;
      } else if (parsed.pathname.startsWith("/watch/")) {
        embedSrc = `${parsed.origin}/embed/${parsed.pathname.replace("/watch/", "")}`;
      }
    } catch {
      // fallback
    }
    const safeTitle = title.replace(/"/g, "&quot;");
    const iframeCode = `<iframe width="560" height="315" src="${embedSrc}" title="${safeTitle}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    try {
      await navigator.clipboard.writeText(iframeCode);
      setCopiedEmbed(true);
      addToast("success", "Embed code copied to clipboard!");
      setTimeout(() => setCopiedEmbed(false), 2000);
    } catch {
      addToast("error", "Failed to copy embed code");
    }
  };

  const finalShareUrl = getShareUrl();
  const encodedUrl = encodeURIComponent(finalShareUrl);
  const encodedText = encodeURIComponent(title);

  const socialLinks = [
    {
      name: "WhatsApp",
      icon: MessageCircle,
      href: `https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}`,
      color: "bg-emerald-600 hover:bg-emerald-700 text-white",
    },
    {
      name: "X",
      icon: XIcon,
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      color: "bg-foreground hover:opacity-90 text-background",
    },
    {
      name: "Telegram",
      icon: Send,
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      color: "bg-sky-600 hover:bg-sky-700 text-white",
    },
  ];

  return (
    <>
      {variant === "pill" && (
        <m.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={handleShareClick}
          className={clsx(
            "flex min-h-10 sm:min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3.5 text-xs sm:text-sm font-medium text-foreground transition-colors hover:bg-surface-hover",
            className,
          )}
          title="Share"
        >
          <Share2 className="h-4 w-4 text-muted" aria-hidden="true" />
          <span>Share</span>
        </m.button>
      )}

      {variant === "icon" && (
        <m.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={handleShareClick}
          className={clsx(
            "flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-surface-hover hover:text-foreground transition-colors",
            className,
          )}
          aria-label="Share"
          title="Share"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
        </m.button>
      )}

      {isOpen && (
        <Modal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Share"
          size="sm"
        >
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2.5">
                Share to social
              </p>
              <div className="grid grid-cols-3 gap-2">
                {socialLinks.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={clsx(
                        "flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-all active:scale-95",
                        s.color,
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{s.name}</span>
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Page Link
              </p>
              <div className="flex items-center gap-2 rounded-lg border border-line bg-background p-1.5">
                <input
                  type="text"
                  readOnly
                  aria-label="Share URL"
                  value={finalShareUrl}
                  className="flex-1 min-w-0 bg-transparent px-2 text-xs text-foreground outline-none truncate"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex min-h-9 items-center gap-1.5 rounded-md bg-accent px-3 text-xs font-semibold text-on-accent hover:opacity-90 transition-opacity shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {currentTime !== undefined && currentTime > 1 && (
              <label className="flex items-center gap-2.5 text-xs font-medium text-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeTimestamp}
                  onChange={(e) => setIncludeTimestamp(e.target.checked)}
                  className="h-4 w-4 rounded border-line accent-accent cursor-pointer"
                />
                <span>
                  Start at{" "}
                  <strong className="font-semibold tabular-nums">
                    {Math.floor(currentTime / 60)}:
                    {String(Math.floor(currentTime % 60)).padStart(2, "0")}
                  </strong>
                </span>
              </label>
            )}

            <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
              <span className="text-xs text-muted">Embed on a website?</span>
              <button
                type="button"
                onClick={handleCopyEmbed}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-accent hover:bg-accent-soft transition-colors"
              >
                <Code className="h-3.5 w-3.5" />
                <span>{copiedEmbed ? "Copied Embed" : "Copy Embed Code"}</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
