"use client";

import React from "react";
import { Modal } from "./Modal";
import { AlertTriangle } from "lucide-react";
import { clsx } from "clsx";
import { ConfirmModalProps } from "@/types";

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
}: ConfirmModalProps) {
  const variantStyles = {
    danger: {
      icon: "text-red-600 dark:text-red-400",
      bg: "bg-red-500/10 border border-red-500/20",
      button: "bg-red-600 hover:bg-red-700 text-white",
    },
    warning: {
      icon: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10 border border-amber-500/20",
      button: "bg-amber-600 hover:bg-amber-700 text-white",
    },
    info: {
      icon: "text-accent",
      bg: "bg-accent-soft border border-accent/20",
      button: "bg-accent hover:opacity-90 text-on-accent",
    },
  };

  const styles = variantStyles[variant];

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="flex flex-col items-center text-center pt-1">
        <div className={clsx("mb-4 flex h-12 w-12 items-center justify-center rounded-xl", styles.bg)}>
          <AlertTriangle className={clsx("h-6 w-6", styles.icon)} aria-hidden="true" />
        </div>

        <h3 className="font-display text-lg font-semibold text-foreground">
          {title}
        </h3>

        <p className="mt-2 text-sm text-muted">
          {message}
        </p>

        <div className="mt-6 flex w-full gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 min-h-11 rounded-lg border border-line bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-hover disabled:opacity-50 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={clsx(
              "flex-1 min-h-11 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50",
              styles.button,
            )}
          >
            {loading ? "Loading..." : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
