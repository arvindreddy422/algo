import { NextRequest, NextResponse } from "next/server";
import { cleanTitle, cleanUrl, deleteImpLink, updateImpLink } from "@/lib/impLinks";
import { getSessionUser } from "@/lib/sessionUser";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const linkId = Number(id);
  if (!Number.isInteger(linkId)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const patch: { title?: string; url?: string } = {};

  if ("title" in body) {
    const title = cleanTitle((body as { title?: unknown }).title);
    if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });
    patch.title = title;
  }

  if ("url" in body) {
    const url = cleanUrl((body as { url?: unknown }).url);
    if (!url) return NextResponse.json({ error: "Enter a valid link." }, { status: 400 });
    patch.url = url;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  const link = await updateImpLink(user.id, linkId, patch);
  if (!link) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(link);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const linkId = Number(id);
  if (!Number.isInteger(linkId)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const deleted = await deleteImpLink(user.id, linkId);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
