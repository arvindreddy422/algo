import { NextRequest, NextResponse } from "next/server";
import { isPlanDate } from "@/lib/planDays";
import { cleanPlanTitle, getPlan, resetPlan, updatePlan } from "@/lib/plan";
import { getSessionUser } from "@/lib/sessionUser";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const snapshot = await getPlan(user.id);
  return NextResponse.json(snapshot);
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const patch: { title?: string; startDate?: string } = {};
  if ("title" in body) {
    const title = cleanPlanTitle((body as { title?: unknown }).title);
    if (!title) return NextResponse.json({ error: "Name the plan." }, { status: 400 });
    patch.title = title;
  }
  if ("startDate" in body) {
    const startDate = (body as { startDate?: unknown }).startDate;
    if (typeof startDate !== "string" || !isPlanDate(startDate)) {
      return NextResponse.json({ error: "Pick a valid start date." }, { status: 400 });
    }
    patch.startDate = startDate;
  }
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  try {
    const plan = await updatePlan(user.id, patch);
    return NextResponse.json({ plan });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update the plan.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || (body as { action?: unknown }).action !== "reset") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const startDate = (body as { startDate?: unknown }).startDate;
  if (typeof startDate !== "string" || !isPlanDate(startDate)) {
    return NextResponse.json({ error: "Pick a valid start date." }, { status: 400 });
  }

  const snapshot = await resetPlan(user.id, startDate);
  return NextResponse.json(snapshot);
}
