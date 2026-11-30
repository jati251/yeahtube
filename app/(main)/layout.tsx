import { getCurrentUser } from "@/lib/auth";
import { getAllCategories } from "@/lib/queries";
import { MainShell } from "@/components/layout/MainShell";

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
    <MainShell
      username={user?.username}
      isAdmin={user?.isAdmin}
      categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
    >
      {children}
    </MainShell>
  );
}
