import { RefObject, MouseEvent, TouchEvent, ChangeEvent } from "react";

export interface QualityOption {
  label: string;
  src: string;
  type?: string;
  width?: number | null;
  height?: number | null;
  isCurrent?: boolean;
}

export interface VideoPlayerProps {
  src: string;
  title?: string;
  poster?: string;
  type?: string;
  width?: number | null;
  height?: number | null;
  qualityOptions?: QualityOption[];
  onQualityChange?: (option: QualityOption) => void;
  onViewThresholdReached?: () => void;
  viewThresholdSeconds?: number;
  ambientLighting?: boolean;
  theaterMode?: boolean;
  onToggleTheater?: () => void;
}

export interface PlayerOverlaysProps {
  title?: string;
  isFastForwarding: boolean;
  toastBadge: string | null;
  playPauseFlash: "play" | "pause" | null;
  skipInfo: { side: "left" | "right"; amount: number } | null;
  isPipActive: boolean;
  waiting: boolean;
  playing: boolean;
  showControls: boolean;
  showSettings: boolean;
  onResumeFromPiP: () => void;
  onTogglePlay: () => void;
}

export interface PlayerControlsProps {
  progressRef: RefObject<HTMLDivElement | null>;
  showControls: boolean;
  showSettings: boolean;
  currentTime: number;
  duration: number;
  buffered: number;
  isDraggingState: boolean;
  volume: number;
  muted: number | boolean;
  currentQualityLabel: string;
  hasQualityOptions?: boolean;
  pipSupported: boolean;
  isPipActive: boolean;
  isFullscreenActive: boolean;
  theaterMode?: boolean;
  onToggleTheater?: () => void;
  playing?: boolean;
  onTogglePlay?: () => void;
  onSeek: (e: MouseEvent<HTMLDivElement>) => void;
  onSeekStart: (e: MouseEvent<HTMLDivElement> | TouchEvent<HTMLDivElement>) => void;
  onToggleMute: () => void;
  onVolumeChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onToggleSettings: () => void;
  onTogglePiP: () => void;
  onToggleFullscreen: () => void;
  formatTime: (t: number) => string;
}

export interface PlayerSettingsMenuProps {
  isOpen: boolean;
  onClose: () => void;
  currentQualityLabel: string;
  qualityOptions?: QualityOption[];
  hasQualityOptions?: boolean;
  playbackSpeed: number;
  onSelectQuality?: (option: QualityOption) => void;
  onSelectSpeed: (speed: number) => void;
  ambientEnabled?: boolean;
  onToggleAmbient?: () => void;
  ambientReducedMotion?: boolean;
}
