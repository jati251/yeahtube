"use client";

import React, { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { FolderPlus, Pencil, Trash2, X, Check } from "lucide-react";
import { CategoryItem, CategoryManagerProps } from "@/types";
import { useCreateCategoryMutation, useDeleteCategoryMutation } from "@/services/queries";
import { api } from "@/lib/api-client";

export type { CategoryItem, CategoryManagerProps };

export function CategoryManager({ initialCategories }: CategoryManagerProps) {
  const { addToast } = useToast();
  const [categories, setCategories] = useState(initialCategories);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  const createMutation = useCreateCategoryMutation();
  const deleteMutation = useDeleteCategoryMutation();

  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setLoading(true);
    try {
      const data = await createMutation.mutateAsync({
        name: newName.trim(),
        description: newDesc.trim(),
      });
      setCategories((prev) => [...prev, data.category]);
      setNewName("");
      setNewDesc("");
      addToast("success", "Category created");
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to create category");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCategory = async (id: number) => {
    if (!editName.trim()) return;

    setLoading(true);
    try {
      const data = await api.patch<{ success: boolean; category: CategoryItem }>(
        `/api/categories/${id}`,
        {
          name: editName.trim(),
          description: editDesc.trim(),
        },
      );

      setCategories((prev) => prev.map((c) => (c.id === id ? data.category : c)));
      setEditingId(null);
      addToast("success", "Category updated");
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to update category");
    } finally {
      setLoading(false);
    }
  };

  const confirmDeleteCategory = async () => {
    if (pendingDeleteId === null) return;
    setLoading(true);
    try {
      await deleteMutation.mutateAsync(pendingDeleteId);
      setCategories((prev) => prev.filter((c) => c.id !== pendingDeleteId));
      addToast("success", "Category deleted");
      setPendingDeleteId(null);
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to delete category");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (cat: CategoryItem) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditDesc(cat.description || "");
  };

  return (
    <div className="space-y-6">
      {/* Add Category Form */}
      <form
        onSubmit={handleAddCategory}
        className="rounded-2xl border border-line/80 bg-surface/70 p-4 sm:p-5"
      >
        <h2 className="mb-3.5 font-display text-sm font-bold text-foreground">
          Add New Category
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <Input
              label="Name"
              name="cat-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Gaming, Music, Vlogs"
              required
            />
          </div>
          <div className="lg:col-span-6">
            <Input
              label="Description (Optional)"
              name="cat-desc"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Brief description of this category"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-2">
            <Button
              type="submit"
              loading={loading}
              size="md"
              className="w-full rounded-xl brand-gradient text-white"
            >
              <FolderPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add
            </Button>
          </div>
        </div>
      </form>

      {/* Categories Table */}
      <div
        role="region"
        aria-label="Categories table"
        tabIndex={0}
        className="overflow-x-auto rounded-2xl border border-line/80 bg-surface/60"
      >
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3.5 font-semibold w-1/3">Name &amp; Slug</th>
              <th className="px-4 py-3.5 font-semibold w-1/2">Description</th>
              <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-surface-hover/60 transition-colors">
                {editingId === cat.id ? (
                  <>
                    <td className="px-4 py-3 align-top">
                      <Input
                        name="edit-name"
                        aria-label="Edit category name"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    </td>
                    <td className="px-4 py-3 align-top">
                      <Input
                        name="edit-desc"
                        aria-label="Edit category description"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                      />
                    </td>
                    <td className="px-4 py-3 text-right align-top">
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => setEditingId(null)}
                          disabled={loading}
                          aria-label="Cancel edit"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleUpdateCategory(cat.id)}
                          loading={loading}
                          aria-label="Save category"
                          className="brand-gradient text-white"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-foreground">{cat.name}</div>
                      <div className="font-mono text-xs text-muted">/{cat.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-foreground/85">
                      {cat.description || <span className="text-muted italic">No description</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-surface-hover hover:text-foreground transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(cat.id)}
                          aria-label={`Delete ${cat.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-red-500/10 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-10 text-center text-sm text-muted">
                  No categories found. Create one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        isOpen={pendingDeleteId !== null}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={confirmDeleteCategory}
        title="Delete Category"
        message="Are you sure you want to delete this category? Posts in this category will become uncategorized."
        confirmLabel="Delete"
        variant="danger"
        loading={loading}
      />
    </div>
  );
}
