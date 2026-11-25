"use client";

import { useEffect, useRef } from "react";
import { useAppStore } from "@/stores/appStore";
import { attachHlsOrNative } from "@/lib/hls-helper";

/**
 * Persistent hidden video element rendered in the main layout.
 * Only mounts the <video> element while Picture-in-Picture is active
 * and subscribes strictly to PiP slices to avoid unrelated re-renders.
 */
export function GlobalPlayer() {
  const globalPiP = useAppStore((s) => s.globalPiP);
  const deactivateGlobalPiP = useAppStore((s) => s.deactivateGlobalPiP);
  const videoRef = useRef<HTMLVideoElement>(null);
  const setupKeyRef = useRef(0);

  // ── Activate / switch video ──────────────────────────
  useEffect(() => {
    if (!globalPiP.isActive || !globalPiP.videoUrl) return;
    const video = videoRef.current;
    if (!video) return;

    const key = ++setupKeyRef.current;

    video.pause();
    video.removeAttribute("src");
    video.load();

    if (globalPiP.poster) {
      video.poster = globalPiP.poster;
    }
    video.muted = false;
    video.volume = 1;

    const onLoadedMetadata = async () => {
      if (setupKeyRef.current !== key) return;
      video.currentTime = globalPiP.currentTime;

      try {
        await video.play();
        if (!document.pictureInPictureElement) {
          await video.requestPictureInPicture();
        }
      } catch (e) {
        console.error("GlobalPlayer: PiP activation failed", e);
        deactivateGlobalPiP();
      }
    };

    const onLeavePictureInPicture = () => {
      if (setupKeyRef.current === key) {
        deactivateGlobalPiP();
      }
    };

    video.addEventListener("loadedmetadata", onLoadedMetadata, { once: true });
    video.addEventListener("leavepictureinpicture", onLeavePictureInPicture);

    const handle = attachHlsOrNative(video, globalPiP.videoUrl, {
      duration: undefined,
      onError: (err) => {
        console.error("GlobalPlayer HLS error:", err);
        deactivateGlobalPiP();
      },
    });

    return () => {
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("leavepictureinpicture", onLeavePictureInPicture);
      handle.destroy();
    };
  }, [globalPiP.isActive, globalPiP.videoUrl, globalPiP.currentTime, globalPiP.poster, deactivateGlobalPiP]);

  // ── Deactivate: exit PiP cleanly ─────────────────────
  useEffect(() => {
    if (globalPiP.isActive) return;
    if (typeof document !== "undefined" && document.pictureInPictureElement) {
      document.exitPictureInPicture().catch(() => {});
    }
  }, [globalPiP.isActive]);

  if (!globalPiP.isActive) return null;

  return (
    <video
      ref={videoRef}
      className="hidden"
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  );
}
