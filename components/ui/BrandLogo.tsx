"use client";

import React, { useId } from "react";
import { clsx } from "clsx";

interface YeahTubeIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  variant?: "gradient" | "monochrome";
}

export function YeahTubeIcon({
  size = 32,
  className,
  variant = "gradient",
  ...props
}: YeahTubeIconProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `yt-bg-${uid}`;
  const sheenId = `yt-sheen-${uid}`;
  const wingId = `yt-wing-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={clsx("shrink-0", className)}
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="52%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id={sheenId} x1="20" y1="2" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={wingId} x1="20" y1="10" x2="31" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
      </defs>

      {/* Modern Squircle Badge */}
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="11"
        fill={variant === "monochrome" ? "currentColor" : `url(#${bgId})`}
      />
      {variant !== "monochrome" && (
        <rect
          x="2.5"
          y="2.5"
          width="35"
          height="35"
          rx="10.5"
          fill={`url(#${sheenId})`}
          stroke="#ffffff"
          strokeOpacity="0.18"
        />
      )}

      {/* Left arm + stem of stylized geometric Y */}
      <path
        d="M10.5 11.5H16.2L20.5 19.2L17.6 24.2L10.5 11.5Z"
        fill={variant === "monochrome" ? "var(--background)" : "#ffffff"}
      />
      {/* Right kinetic wing + stem forming subtle forward motion / play energy */}
      <path
        d="M29.5 11.5H23.8L17.6 22.3V29.5H22.4V23.4L29.5 11.5Z"
        fill={variant === "monochrome" ? "var(--background)" : `url(#${wingId})`}
      />
      {/* Crisp white core highlight at the Y junction */}
      {variant !== "monochrome" && (
        <path
          d="M17.6 22.3L22.4 23.4V29.5H17.6V22.3Z"
          fill="#ffffff"
        />
      )}
    </svg>
  );
}

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  withText?: boolean;
  className?: string;
  iconOnlyOnMobile?: boolean;
}

export function BrandLogo({
  size = "md",
  withText = true,
  className,
  iconOnlyOnMobile = false,
}: BrandLogoProps) {
  const iconSize = size === "lg" ? 42 : size === "sm" ? 26 : 32;
  return (
    <span className={clsx("inline-flex items-center gap-2.5 select-none", className)}>
      <YeahTubeIcon size={iconSize} className="drop-shadow-xs" />
      {withText && (
        <span
          className={clsx(
            "font-display font-extrabold tracking-[-0.045em] leading-none",
            size === "lg" ? "text-2xl sm:text-3xl" : size === "sm" ? "text-base" : "text-lg sm:text-[21px]",
            iconOnlyOnMobile && "hidden sm:inline",
          )}
        >
          <span className="text-foreground">Yeah</span>
          <span className="bg-gradient-to-r from-blue-500 via-sky-500 to-cyan-400 bg-clip-text text-transparent">
            Tube
          </span>
        </span>
      )}
    </span>
  );
}
