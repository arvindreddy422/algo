import { NextRequest, NextResponse } from "next/server";
import { cleanNote, savePlanNote, setPlanCheck, setPlanDay, validDay } from "@/lib/plan";
import { getSessionUser } from "@/lib/sessionUser";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ day: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { day: raw } = await params;
  const day = Number(raw);
  if (!validDay(day)) return NextResponse.json({ error: "That day is outside the 21." }, { status: 400 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    if ("note" in body) {
      const note = cleanNote((body as { note?: unknown }).note);
      if (note == null) return NextResponse.json({ error: "Could not save the note." }, { status: 400 });
      const saved = await savePlanNote(user.id, day, note);
      return NextResponse.json({ note: saved });
    }

    if ("complete" in body) {
      const complete = (body as { complete?: unknown }).complete;
      if (typeof complete !== "boolean") {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
      }
      await setPlanDay(user.id, day, complete);
      return NextResponse.json({ ok: true });
    }

    if ("itemId" in body && "done" in body) {
      const itemId = Number((body as { itemId?: unknown }).itemId);
      const done = (body as { done?: unknown }).done;
      if (!Number.isInteger(itemId) || typeof done !== "boolean") {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
      }
      const updated = await setPlanCheck(user.id, day, itemId, done);
      if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json({ ok: true });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
}
