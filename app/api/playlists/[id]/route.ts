import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { getDb, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { requireCsrf } from "@/lib/csrf";
import { eq, and } from "drizzle-orm";

export const dynamic = "force-dynamic";

function parsePositiveInt(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const playlistId = parsePositiveInt(id);
    if (!playlistId) {
      return NextResponse.json({ error: "Invalid playlist ID" }, { status: 400 });
    }

    const user = await getCurrentUser();
    const db = getDb();

    const [playlist] = await db
      .select()
      .from(schema.playlists)
      .where(eq(schema.playlists.id, playlistId));

    if (!playlist) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const isOwner = Boolean(user && playlist.userId === user.id);
    const isPublicAccess = playlist.isPublic === 1 && playlist.channel === "public";

    if (!isOwner && !isPublicAccess) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const items = await db
      .select({
        id: schema.playlistItems.id,
        postId: schema.playlistItems.postId,
        addedAt: schema.playlistItems.addedAt,
        postTitle: schema.posts.title,
      })
      .from(schema.playlistItems)
      .innerJoin(schema.posts, eq(schema.playlistItems.postId, schema.posts.id))
      .where(eq(schema.playlistItems.playlistId, playlistId));

    return NextResponse.json({ playlist, items });
  } catch (error) {
    console.error("Playlist GET error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const csrfError = requireCsrf(request);
    if (csrfError) return csrfError;

    const { id } = await params;
    const playlistId = parsePositiveInt(id);
    if (!playlistId) {
      return NextResponse.json({ error: "Invalid playlist ID" }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const postId = Number(body.postId);

    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "Valid postId is required" }, { status: 400 });
    }

    const db = getDb();

    const [playlist] = await db
      .select()
      .from(schema.playlists)
      .where(eq(schema.playlists.id, playlistId));

    if (!playlist || playlist.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [existing] = await db
      .select()
      .from(schema.playlistItems)
      .where(
        and(
          eq(schema.playlistItems.playlistId, playlistId),
          eq(schema.playlistItems.postId, postId)
        )
      );

    if (existing) {
      return NextResponse.json({ error: "Already in playlist" }, { status: 400 });
    }

    const [newItem] = await db
      .insert(schema.playlistItems)
      .values({ playlistId, postId })
      .returning();

    return NextResponse.json({ success: true, item: newItem });
  } catch (error) {
    console.error("Playlist POST error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const csrfError = requireCsrf(request);
    if (csrfError) return csrfError;

    const { id } = await params;
    const playlistId = parsePositiveInt(id);
    if (!playlistId) {
      return NextResponse.json({ error: "Invalid playlist ID" }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json().catch(() => ({}));
    const rawPostId = body?.postId;
    const postId = rawPostId !== undefined ? Number(rawPostId) : undefined;
    if (postId !== undefined && (!Number.isInteger(postId) || postId <= 0)) {
      return NextResponse.json({ error: "Invalid postId" }, { status: 400 });
    }

    const db = getDb();

    const [playlist] = await db
      .select()
      .from(schema.playlists)
      .where(eq(schema.playlists.id, playlistId));

    if (!playlist || playlist.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (postId !== undefined) {
      await db
        .delete(schema.playlistItems)
        .where(
          and(
            eq(schema.playlistItems.playlistId, playlistId),
            eq(schema.playlistItems.postId, postId)
          )
        );
      return NextResponse.json({ success: true });
    }

    await db
      .delete(schema.playlists)
      .where(eq(schema.playlists.id, playlistId));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Playlist DELETE error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const csrfError = requireCsrf(request);
    if (csrfError) return csrfError;

    const { id } = await params;
    const playlistId = parsePositiveInt(id);
    if (!playlistId) {
      return NextResponse.json({ error: "Invalid playlist ID" }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const name = body.name !== undefined ? String(body.name).trim() : undefined;
    const channel =
      body.channel !== undefined
        ? body.channel === "public"
          ? ("public" as const)
          : ("private" as const)
        : undefined;
    const isPublic = body.isPublic !== undefined ? (body.isPublic ? 1 : 0) : undefined;

    if (name !== undefined && !name) {
      return NextResponse.json(
        { error: "Playlist name cannot be empty" },
        { status: 400 }
      );
    }

    const db = getDb();

    const [playlist] = await db
      .select()
      .from(schema.playlists)
      .where(eq(schema.playlists.id, playlistId));

    if (!playlist || playlist.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updateData: { name?: string; channel?: "public" | "private"; isPublic?: number } = {};
    if (name !== undefined) updateData.name = name;
    if (channel !== undefined) updateData.channel = channel;
    if (isPublic !== undefined) updateData.isPublic = isPublic;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    const [updated] = await db
      .update(schema.playlists)
      .set(updateData)
      .where(eq(schema.playlists.id, playlistId))
      .returning();

    return NextResponse.json({ success: true, playlist: updated });
  } catch (error) {
    console.error("Playlist PATCH error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
