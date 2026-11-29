"use client";

import React, { useState } from "react";
import { CurrentUser } from "@/lib/auth";
import { useChangePasswordMutation } from "@/services/queries";
import { useToast } from "@/components/ui/Toast";
import { useAppStore } from "@/stores/appStore";
import {
  KeyRound,
  Shield,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Sliders,
  Globe,
  Lock,
  LayoutGrid,
  List,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { clsx } from "clsx";

interface SettingsClientProps {
  user: CurrentUser;
}

export function SettingsClient({ user }: SettingsClientProps) {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<"security" | "preferences">("security");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const changePasswordMutation = useChangePasswordMutation();

  const showPublicPosts = useAppStore((s) => s.showPublicPosts);
  const setShowPublicPosts = useAppStore((s) => s.setShowPublicPosts);
  const triggerPostsRefresh = useAppStore((s) => s.triggerPostsRefresh);
  const feedViewMode = useAppStore((s) => s.feedViewMode);
  const setFeedViewMode = useAppStore((s) => s.setFeedViewMode);

  const getStrength = (pass: string) => {
    if (!pass) return { score: 0, text: "", bar: "", label: "" };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 10) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/\d/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1;

    switch (score) {
      case 1:
        return { score: 1, text: "Weak", bar: "bg-red-500", label: "text-red-500" };
      case 2:
        return { score: 2, text: "Fair", bar: "bg-amber-500", label: "text-amber-500" };
      case 3:
        return { score: 3, text: "Good", bar: "bg-accent", label: "text-accent" };
      case 4:
        return { score: 4, text: "Strong", bar: "bg-emerald-500", label: "text-emerald-500" };
      default:
        return { score: 0, text: "", bar: "", label: "" };
    }
  };

  const strength = getStrength(newPassword);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!currentPassword) {
      setErrorMessage("Please enter your current password");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setErrorMessage("New password must be at least 6 characters long");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("New passwords do not match");
      return;
    }

    if (currentPassword === newPassword) {
      setErrorMessage("New password must be different from current password");
      return;
    }

    changePasswordMutation.mutate(
      {
        currentPassword,
        newPassword,
        confirmPassword,
      },
      {
        onSuccess: (data) => {
          setSuccessMessage(data.message || "Password changed successfully!");
          addToast("success", "Password changed successfully!");
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
        },
        onError: (err: Error) => {
          const msg = err?.message || "Failed to change password. Please check your credentials.";
          setErrorMessage(msg);
          addToast("error", msg);
        },
      },
    );
  };

  const inputClass =
    "min-h-11 w-full rounded-lg border border-line bg-background pl-3.5 pr-11 text-sm text-foreground placeholder:text-muted focus:border-accent transition-colors";

  return (
    <div className="space-y-5">
      {/* Header Profile Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-accent-soft text-lg font-bold text-accent">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-lg sm:text-xl font-bold text-foreground truncate">
                @{user.username}
              </h1>
              {user.isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  <Shield className="h-3 w-3" aria-hidden="true" />
                  Admin
                </span>
              )}
            </div>
            <p className="text-xs text-muted mt-0.5">
              Account security & display preferences
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center rounded-lg border border-line bg-background p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className={clsx(
              "flex min-h-9 items-center gap-2 rounded-md px-3.5 text-xs font-semibold transition-colors",
              activeTab === "security"
                ? "bg-surface text-foreground shadow-xs"
                : "text-muted hover:text-foreground",
            )}
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            Security
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preferences")}
            className={clsx(
              "flex min-h-9 items-center gap-2 rounded-md px-3.5 text-xs font-semibold transition-colors",
              activeTab === "preferences"
                ? "bg-surface text-foreground shadow-xs"
                : "text-muted hover:text-foreground",
            )}
          >
            <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
            Preferences
          </button>
        </div>
      </div>

      {/* Security Tab */}
      {activeTab === "security" && (
        <div className="rounded-xl border border-line bg-surface p-5 sm:p-7">
          <div className="max-w-lg">
            <div className="mb-5">
              <h2 className="font-display text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-accent" aria-hidden="true" />
                Change Password
              </h2>
              <p className="text-xs text-muted mt-1">
                Use a strong, unique password to protect your account.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mb-5 flex items-center gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-3.5 text-xs font-medium text-red-600 dark:text-red-400"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="mb-5 flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label htmlFor="current-password" className="block text-xs font-semibold text-foreground mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="current-password"
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter your current password"
                    autoComplete="current-password"
                    required
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    aria-label={showCurrent ? "Hide current password" : "Show current password"}
                    className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md text-muted hover:text-foreground"
                  >
                    {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="new-password" className="block text-xs font-semibold text-foreground mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    aria-label={showNew ? "Hide new password" : "Show new password"}
                    className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md text-muted hover:text-foreground"
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {newPassword.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted">Strength</span>
                      <span className={clsx("font-semibold", strength.label)}>
                        {strength.text}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 h-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={clsx(
                            "rounded-full transition-colors duration-200",
                            strength.score >= step ? strength.bar : "bg-line",
                          )}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-xs font-semibold text-foreground mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md text-muted hover:text-foreground"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={changePasswordMutation.isPending}
                  className="w-full sm:w-auto"
                >
                  {changePasswordMutation.isPending ? "Updating…" : "Update Password"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === "preferences" && (
        <div className="rounded-xl border border-line bg-surface p-5 sm:p-7 space-y-5">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
              <Sliders className="h-4 w-4 text-accent" aria-hidden="true" />
              Feed & Display Preferences
            </h2>
            <p className="text-xs text-muted mt-1">
              Customize how content is displayed across your feeds.
            </p>
          </div>

          <div className="divide-y divide-line">
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
                  {showPublicPosts ? (
                    <Globe className="h-4 w-4 text-emerald-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <Lock className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
                  )}
                  Public Channel Feed
                </div>
                <p className="text-xs text-muted mt-0.5">
                  {showPublicPosts
                    ? "Showing public media from all channels."
                    : "Viewing only your personal private media."}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={showPublicPosts}
                aria-label="Toggle public channel feed"
                onClick={() => {
                  const next = !showPublicPosts;
                  setShowPublicPosts(next);
                  triggerPostsRefresh();
                  document.cookie = `show-public-posts=${next}; path=/; max-age=31536000; SameSite=Lax`;
                  addToast("info", next ? "Switched to Public channel" : "Switched to Private channel");
                }}
                className={clsx(
                  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200",
                  showPublicPosts ? "bg-emerald-500" : "bg-line",
                )}
              >
                <span
                  className={clsx(
                    "inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200",
                    showPublicPosts ? "translate-x-6" : "translate-x-1",
                  )}
                />
              </button>
            </div>

            <div className="py-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-semibold text-sm text-foreground">
                  Feed Layout Mode
                </div>
                <p className="text-xs text-muted mt-0.5">
                  Choose between responsive grid or linear list view.
                </p>
              </div>

              <div className="flex items-center rounded-lg border border-line bg-background p-1">
                <button
                  type="button"
                  aria-pressed={feedViewMode === "grid"}
                  onClick={() => setFeedViewMode("grid")}
                  className={clsx(
                    "flex min-h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors",
                    feedViewMode === "grid"
                      ? "bg-surface text-foreground shadow-xs"
                      : "text-muted hover:text-foreground",
                  )}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  Grid
                </button>
                <button
                  type="button"
                  aria-pressed={feedViewMode === "list"}
                  onClick={() => setFeedViewMode("list")}
                  className={clsx(
                    "flex min-h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors",
                    feedViewMode === "list"
                      ? "bg-surface text-foreground shadow-xs"
                      : "text-muted hover:text-foreground",
                  )}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  List
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
