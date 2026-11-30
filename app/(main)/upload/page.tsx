import "server-only";
import React from "react";
import { getAllCategories } from "@/lib/queries";
import { UploadForm } from "@/components/upload/UploadForm";
import { ArrowLeft, Upload } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Upload Media",
  description: "Upload videos, Shorts, and photo collections to YeahTube.",
};

export const dynamic = "force-dynamic";

export default async function UploadPage() {
  const categories = await getAllCategories();

  return (
    <div className="mx-auto max-w-3xl px-3.5 py-5 sm:px-6 sm:py-8 lg:px-8">
      <Link
        href="/"
        className="mb-4 inline-flex min-h-9 items-center gap-1.5 rounded-xl px-2.5 -ml-2.5 text-sm font-medium text-muted hover:bg-surface hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to feed
      </Link>

      <div className="mb-6 flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl brand-gradient text-white shadow-md shadow-blue-600/20">
          <Upload className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
            Upload Media
          </h1>
          <p className="text-xs sm:text-sm text-muted">
            Publish 4K videos, Shorts, or photo galleries to your channel
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-line/80 bg-surface/70 p-4 sm:p-6 md:p-7">
        <UploadForm
          categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
        />
      </div>
    </div>
  );
}
