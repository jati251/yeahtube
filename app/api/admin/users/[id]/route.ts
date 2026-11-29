import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { requireCsrf } from "@/lib/csrf";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const updateUserSchema = z
  .object({
    isWhitelisted: z.boolean().optional(),
    isAdmin: z.boolean().optional(),
  })
  .refine(
    (data) => data.isWhitelisted !== undefined || data.isAdmin !== undefined,
    { message: "At least one field (isWhitelisted or isAdmin) must be provided" },
  );

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const csrfError = requireCsrf(request);
    if (csrfError) return csrfError;

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!user.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const targetUserId = Number(id);
    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const parsed = updateUserSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request payload" },
        { status: 400 },
      );
    }

    const body = parsed.data;
    const db = getDb();

    const [targetUser] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, targetUserId))
      .limit(1);

    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Prevent self-demotion or self-lockout
    if (targetUserId === user.id) {
      if (body.isAdmin === false) {
        return NextResponse.json(
          { error: "Cannot remove your own admin status" },
          { status: 400 },
        );
      }
      if (body.isWhitelisted === false) {
        return NextResponse.json(
          { error: "Cannot remove yourself from the whitelist" },
          { status: 400 },
        );
      }
    }

    const updates: { isWhitelisted?: number; isAdmin?: number } = {};
    if (body.isWhitelisted !== undefined) {
      updates.isWhitelisted = body.isWhitelisted ? 1 : 0;
    }
    if (body.isAdmin !== undefined) {
      updates.isAdmin = body.isAdmin ? 1 : 0;
    }

    await db
      .update(schema.users)
      .set(updates)
      .where(eq(schema.users.id, targetUserId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin update error:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 },
    );
  }
}
