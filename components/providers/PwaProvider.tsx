"use client";

import React, { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  useEffect(() => {
    let bannerTimer: ReturnType<typeof setTimeout> | null = null;

    // 1. Register Service Worker for PWA installability (handles already-loaded documents too)
    const registerSw = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Silently ignore SW registration failure (e.g. private browsing / unsupported)
      });
    };

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      if (document.readyState === "complete") {
        registerSw();
      } else {
        window.addEventListener("load", registerSw, { once: true });
      }
    }

    // 2. Listen for beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      try {
        const dismissedTime = localStorage.getItem("yeahtube_pwa_dismissed");
        const isRecentlyDismissed =
          dismissedTime && Date.now() - parseInt(dismissedTime, 10) < 7 * 24 * 60 * 60 * 1000;

        if (!isRecentlyDismissed) {
          if (bannerTimer) clearTimeout(bannerTimer);
          bannerTimer = setTimeout(() => setShowInstallBanner(true), 4000);
        }
      } catch {
        // Ignore storage errors
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("load", registerSw);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      if (bannerTimer) clearTimeout(bannerTimer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    setShowInstallBanner(false);
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowInstallBanner(false);
    try {
      localStorage.setItem("yeahtube_pwa_dismissed", String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <>
      {children}

      {showInstallBanner && (
        <div
          role="dialog"
          aria-label="Install YeahTube App"
          className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-sm rounded-xl border border-line bg-surface/95 p-4 shadow-xl backdrop-blur-md animate-slide-up sm:bottom-6 sm:right-6 sm:left-auto"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-on-accent font-display text-sm font-bold">
              YT
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="truncate text-sm font-semibold text-foreground">
                Install YeahTube
              </h4>
              <p className="truncate text-xs text-muted">
                Add to your home screen for quick access
              </p>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              className="rounded-md p-1.5 text-muted hover:bg-background hover:text-foreground transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleDismiss}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-muted hover:bg-background hover:text-foreground transition-colors"
            >
              Not now
            </button>
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3.5 py-1.5 text-xs font-medium text-on-accent hover:opacity-90 active:scale-95 transition-all"
            >
              <Download className="h-3.5 w-3.5" />
              Install
            </button>
          </div>
        </div>
      )}
    </>
  );
}
