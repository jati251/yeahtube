import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { getDb, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { requireCsrf } from "@/lib/csrf";
import { and, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const csrfError = requireCsrf(request);
    if (csrfError) return csrfError;

    const user = await getCurrentUser();
    if (!user) {
      // Guest users do not have persistent watch history — silently skip with 200
      return NextResponse.json({ success: true, skipped: true }, { status: 200 });
    }

    const { id } = await params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
    }

    const db = getDb();

    // Check if entry exists
    const [existing] = await db
      .select()
      .from(schema.watchHistory)
      .where(
        and(
          eq(schema.watchHistory.userId, user.id),
          eq(schema.watchHistory.postId, postId)
        )
      );

    if (existing) {
      // Update watchedAt
      await db
        .update(schema.watchHistory)
        .set({ watchedAt: new Date() })
        .where(eq(schema.watchHistory.id, existing.id));
    } else {
      // Insert new
      await db.insert(schema.watchHistory).values({
        userId: user.id,
        postId,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("History tracking error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
