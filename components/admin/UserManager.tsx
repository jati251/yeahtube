"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Shield, ShieldOff, Check, X, UserPlus } from "lucide-react";
import { UserManagerProps } from "@/types";
import { formatDate } from "@/utils";
import { api } from "@/lib/api-client";

export function UserManager({ initialUsers, currentUserId }: UserManagerProps) {
  const router = useRouter();
  const { addToast } = useToast();

  const [userList, setUserList] = useState(initialUsers);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newIsAdmin, setNewIsAdmin] = useState(false);
  const [adding, setAdding] = useState(false);

  const updateUserField = async (
    userId: number,
    field: "isWhitelisted" | "isAdmin",
    currentValue: boolean,
  ) => {
    try {
      const newValue = !currentValue;
      await api.patch(`/api/admin/users/${userId}`, { [field]: newValue });

      setUserList((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, [field]: newValue } : u)),
      );

      const message =
        field === "isWhitelisted"
          ? `User ${currentValue ? "removed from" : "added to"} whitelist`
          : `Admin status ${currentValue ? "removed" : "granted"}`;

      addToast("success", message);
      router.refresh();
    } catch {
      addToast("error", "Failed to update user");
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newPassword.trim()) {
      addToast("error", "Username and password required");
      return;
    }
    setAdding(true);
    try {
      const data = await api.post<{ user: (typeof initialUsers)[0] }>("/api/admin/users", {
        username: newUsername.trim(),
        password: newPassword.trim(),
        isAdmin: newIsAdmin,
      });

      addToast("success", `User "${newUsername.trim()}" created`);
      setUserList((prev) => [...prev, data.user]);
      setNewUsername("");
      setNewPassword("");
      setNewIsAdmin(false);
      router.refresh();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add User Form */}
      <form
        onSubmit={handleAddUser}
        className="rounded-2xl border border-line/80 bg-surface/70 p-4 sm:p-5"
      >
        <h2 className="mb-3.5 font-display text-sm font-bold text-foreground">
          Add New User
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <Input
              label="Username"
              name="new-username"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="Enter username"
              required
            />
          </div>
          <div className="lg:col-span-4">
            <Input
              label="Password"
              name="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-4 lg:justify-end">
            <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={newIsAdmin}
                onChange={(e) => setNewIsAdmin(e.target.checked)}
                className="h-4 w-4 rounded border-line accent-accent cursor-pointer"
              />
              Admin role
            </label>
            <Button
              type="submit"
              loading={adding}
              size="md"
              className="rounded-xl brand-gradient text-white"
            >
              <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add User
            </Button>
          </div>
        </div>
      </form>

      {/* Users Table */}
      <div
        role="region"
        aria-label="Users table"
        tabIndex={0}
        className="overflow-x-auto rounded-2xl border border-line/80 bg-surface/60"
      >
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3.5 font-semibold">User</th>
              <th className="px-4 py-3.5 font-semibold">Whitelisted</th>
              <th className="px-4 py-3.5 font-semibold">Role</th>
              <th className="px-4 py-3.5 font-semibold">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {userList.map((u) => (
              <tr
                key={u.id}
                className="hover:bg-surface-hover/60 transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl brand-gradient text-xs font-bold text-white">
                      {u.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-foreground truncate">
                        @{u.username}
                      </span>
                      {u.id === currentUserId && (
                        <span className="shrink-0 rounded-md bg-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent">
                          You
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => updateUserField(u.id, "isWhitelisted", u.isWhitelisted)}
                    disabled={u.id === currentUserId}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                      u.isWhitelisted
                        ? "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 dark:text-emerald-400"
                        : "bg-surface-hover text-muted hover:text-foreground"
                    }`}
                    title={u.id === currentUserId ? "Cannot modify your own whitelist status" : undefined}
                  >
                    {u.isWhitelisted ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" /> Active
                      </>
                    ) : (
                      <>
                        <X className="h-3.5 w-3.5" aria-hidden="true" /> Blocked
                      </>
                    )}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => updateUserField(u.id, "isAdmin", u.isAdmin)}
                    disabled={u.id === currentUserId}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors disabled:opacity-50 ${
                      u.isAdmin
                        ? "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 dark:text-amber-400"
                        : "bg-surface-hover text-muted hover:text-foreground"
                    }`}
                  >
                    {u.isAdmin ? (
                      <>
                        <Shield className="h-3.5 w-3.5" aria-hidden="true" /> Admin
                      </>
                    ) : (
                      <>
                        <ShieldOff className="h-3.5 w-3.5" aria-hidden="true" /> Member
                      </>
                    )}
                  </button>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                  {formatDate(u.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
