import React from "react";
import { clsx } from "clsx";

interface YeahTubeIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  variant?: "gradient" | "monochrome";
}

export function YeahTubeIcon({ size = 28, className, variant = "gradient", ...props }: YeahTubeIconProps) {
  const w = Math.round(size * 1.25);
  return (
    <svg
      width={w}
      height={size}
      viewBox="0 0 40 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={clsx("shrink-0", className)}
      aria-hidden="true"
      {...props}
    >
      <rect
        x="1"
        y="3"
        width="38"
        height="26"
        rx="8"
        fill={variant === "monochrome" ? "currentColor" : "var(--accent)"}
      />
      <path
        d="M16.5 11.2L26 16L16.5 20.8V11.2Z"
        fill={variant === "monochrome" ? "var(--background)" : "#ffffff"}
      />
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
  const iconSize = size === "lg" ? 36 : size === "sm" ? 22 : 26;
  return (
    <span className={clsx("inline-flex items-center gap-2 select-none", className)}>
      <YeahTubeIcon size={iconSize} />
      {withText && (
        <span
          className={clsx(
            "font-display font-extrabold tracking-[-0.04em] text-foreground leading-none",
            size === "lg" ? "text-2xl sm:text-3xl" : size === "sm" ? "text-base" : "text-lg sm:text-[20px]",
            iconOnlyOnMobile && "hidden sm:inline",
          )}
        >
          YeahTube
        </span>
      )}
    </span>
  );
}
