import { NextRequest, NextResponse } from "next/server";
import { cleanItemTitle, deletePlanItem, movePlanItem, renamePlanItem } from "@/lib/plan";
import { getSessionUser } from "@/lib/sessionUser";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isInteger(itemId)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const direction = (body as { direction?: unknown }).direction;
  if (direction === "up" || direction === "down") {
    const items = await movePlanItem(user.id, itemId, direction);
    if (!items) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ items });
  }

  if ("title" in body) {
    const title = cleanItemTitle((body as { title?: unknown }).title);
    if (!title) return NextResponse.json({ error: "Write the item first." }, { status: 400 });
    const item = await renamePlanItem(user.id, itemId, title);
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  }

  return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isInteger(itemId)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const deleted = await deletePlanItem(user.id, itemId);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
