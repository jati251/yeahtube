import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getAllCategories } from "@/lib/queries";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import dynamic from "next/dynamic";

const GlobalPlayer = dynamic(() => import("@/components/media/GlobalPlayer").then(mod => mod.GlobalPlayer));

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, categories] = await Promise.all([
    getCurrentUser(),
    getAllCategories(),
  ]);

  return (
    <div className="min-h-dvh overflow-x-clip">
      <Suspense fallback={<div className="h-[64px] sm:h-[68px] border-b border-line bg-background" />}>
        <Header
          username={user?.username}
          isAdmin={user?.isAdmin}
          categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
        />
      </Suspense>
      <a
        href="#main-content"
        className="fixed left-4 top-2 z-[100] -translate-y-24 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-lg transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <main id="main-content" className="overflow-x-clip pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] lg:pb-8">
        {children}
      </main>
      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>
      <GlobalPlayer />
    </div>
  );
}
