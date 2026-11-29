"use client";

import React, { useEffect, useCallback, useId } from "react";
import { clsx } from "clsx";
import { X } from "lucide-react";
import { ModalProps } from "@/types";
import { MODAL_SIZE_STYLES } from "@/constants";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { m, AnimatePresence } from "framer-motion";

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}: ModalProps) {
  const titleId = useId();

  useBodyScrollLock(isOpen);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6 overscroll-contain">
          {/* Backdrop */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/60 backdrop-blur-sm touch-none"
          />

          {/* Modal Dialog */}
          <m.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring", damping: 28, stiffness: 380 }}
            className={clsx(
              "relative z-10 flex w-full max-h-[90dvh] flex-col overflow-hidden rounded-t-2xl sm:rounded-xl border border-line bg-surface shadow-2xl overscroll-contain pb-[env(safe-area-inset-bottom,0px)] sm:pb-0",
              MODAL_SIZE_STYLES[size],
            )}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-label={!title ? "Dialog" : undefined}
          >
            {/* Header */}
            {title ? (
              <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-3.5 sm:px-6 sm:py-4">
                <h2
                  id={titleId}
                  className="text-base sm:text-lg font-semibold tracking-tight text-foreground"
                >
                  {title}
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-10 w-10 -mr-1.5 items-center justify-center rounded-lg text-muted hover:bg-surface-hover hover:text-foreground active:scale-95 transition-all"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-surface-hover hover:text-foreground active:scale-95 transition-all"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {/* Scrollable Content Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 overscroll-contain">
              {children}
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
