import { NextRequest, NextResponse } from "next/server";
import { addPlanItem, cleanItemTitle } from "@/lib/plan";
import { getSessionUser } from "@/lib/sessionUser";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const title = cleanItemTitle((body as { title?: unknown }).title);
  if (!title) return NextResponse.json({ error: "Write the item first." }, { status: 400 });

  try {
    const item = await addPlanItem(user.id, title);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not add that.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
