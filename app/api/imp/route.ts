import { NextRequest, NextResponse } from "next/server";
import { cleanTitle, cleanUrl, createImpLink, listImpLinks } from "@/lib/impLinks";
import { getSessionUser } from "@/lib/sessionUser";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  const links = await listImpLinks(user.id, q || undefined);
  return NextResponse.json({ links });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const title = cleanTitle((body as { title?: unknown }).title);
  if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });

  const url = cleanUrl((body as { url?: unknown }).url);
  if (!url) return NextResponse.json({ error: "Enter a valid link." }, { status: 400 });

  const link = await createImpLink(user.id, { title, url });
  return NextResponse.json(link, { status: 201 });
}
