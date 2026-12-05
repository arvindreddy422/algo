import { NextResponse } from "next/server";
import { getDueCounts, getUserStats } from "@/app/actions";
import { getSessionUser } from "@/lib/sessionUser";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "admin") {
    return NextResponse.json({ stats: null, dueCounts: { dsa: 0, sql: 0 } });
  }

  const [stats, dueCounts] = await Promise.all([getUserStats(), getDueCounts()]);
  return NextResponse.json({ stats, dueCounts });
}
