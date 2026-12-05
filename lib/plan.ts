import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { planBoards, planChecks, planItems, planNotes } from "@/db/schema";
import {
  PLAN_DAYS,
  PLAN_ITEM_MAX,
  isPlanDate,
  type PlanBoard,
  type PlanCheck,
  type PlanItem,
  type PlanNote,
} from "@/lib/planDays";

export type PlanSnapshot = {
  plan: PlanBoard;
  items: PlanItem[];
  checks: PlanCheck[];
  notes: PlanNote[];
};

const TITLE_MAX = 80;
const ITEM_MAX = 120;
const NOTE_MAX = 2000;

let ready: Promise<void> | null = null;

function ensurePlanTables() {
  ready ??= (async () => {
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS plan_boards (
        user_id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        start_date TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS plan_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        position INTEGER NOT NULL,
        created_at TEXT NOT NULL
      )
    `);
    await db.run(sql`
      CREATE INDEX IF NOT EXISTS plan_items_user_idx ON plan_items (user_id, position)
    `);
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS plan_checks (
        user_id TEXT NOT NULL,
        item_id INTEGER NOT NULL,
        day INTEGER NOT NULL,
        PRIMARY KEY (user_id, item_id, day)
      )
    `);
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS plan_notes (
        user_id TEXT NOT NULL,
        day INTEGER NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL,
        PRIMARY KEY (user_id, day)
      )
    `);
  })();
  return ready;
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim().slice(0, max);
  return text || null;
}

export function cleanPlanTitle(value: unknown) {
  return clean(value, TITLE_MAX);
}

export function cleanItemTitle(value: unknown) {
  return clean(value, ITEM_MAX);
}

export function cleanNote(value: unknown) {
  if (typeof value !== "string") return null;
  return value.replace(/\r\n/g, "\n").trim().slice(0, NOTE_MAX);
}

export function validDay(value: number) {
  return Number.isInteger(value) && value >= 1 && value <= PLAN_DAYS;
}

function toItem(row: typeof planItems.$inferSelect): PlanItem {
  return { id: row.id, title: row.title, position: row.position };
}

async function ensureBoard(userId: string) {
  await ensurePlanTables();
  const existing = await db.select().from(planBoards).where(eq(planBoards.userId, userId)).limit(1);
  if (existing[0]) return existing[0];

  const now = new Date().toISOString();
  try {
    await db.insert(planBoards).values({
      userId,
      title: "21 day plan",
      startDate: null,
      createdAt: now,
      updatedAt: now,
    });
  } catch {
    const again = await db.select().from(planBoards).where(eq(planBoards.userId, userId)).limit(1);
    if (again[0]) return again[0];
    throw new Error("Could not create the plan.");
  }

  const created = await db.select().from(planBoards).where(eq(planBoards.userId, userId)).limit(1);
  if (!created[0]) throw new Error("Could not create the plan.");
  return created[0];
}

export async function getPlan(userId: string): Promise<PlanSnapshot> {
  const board = await ensureBoard(userId);
  const [items, checks, notes] = await Promise.all([
    db.select().from(planItems).where(eq(planItems.userId, userId)).orderBy(asc(planItems.position), asc(planItems.id)),
    db.select().from(planChecks).where(eq(planChecks.userId, userId)),
    db.select().from(planNotes).where(eq(planNotes.userId, userId)).orderBy(asc(planNotes.day)),
  ]);

  return {
    plan: { title: board.title, startDate: board.startDate },
    items: items.map(toItem),
    checks: checks.map((row) => ({ itemId: row.itemId, day: row.day })),
    notes: notes.map((row) => ({ day: row.day, note: row.note })),
  };
}

export async function updatePlan(
  userId: string,
  input: { title?: string; startDate?: string }
): Promise<PlanBoard> {
  await ensureBoard(userId);
  const patch: Partial<typeof planBoards.$inferInsert> = { updatedAt: new Date().toISOString() };
  if (input.title != null) patch.title = input.title;
  if (input.startDate != null) {
    if (!isPlanDate(input.startDate)) throw new Error("Pick a valid start date.");
    patch.startDate = input.startDate;
  }

  const rows = await db.update(planBoards).set(patch).where(eq(planBoards.userId, userId)).returning();
  return { title: rows[0].title, startDate: rows[0].startDate };
}

export async function resetPlan(userId: string, startDate: string): Promise<PlanSnapshot> {
  if (!isPlanDate(startDate)) throw new Error("Pick a valid start date.");
  await ensureBoard(userId);
  const now = new Date().toISOString();
  await db.delete(planChecks).where(eq(planChecks.userId, userId));
  await db.delete(planNotes).where(eq(planNotes.userId, userId));
  await db
    .update(planBoards)
    .set({ startDate, updatedAt: now })
    .where(eq(planBoards.userId, userId));
  return getPlan(userId);
}

async function ownedItem(userId: string, id: number) {
  const rows = await db
    .select()
    .from(planItems)
    .where(and(eq(planItems.id, id), eq(planItems.userId, userId)))
    .limit(1);
  return rows[0] ?? null;
}

export async function addPlanItem(userId: string, title: string): Promise<PlanItem> {
  await ensureBoard(userId);
  const existing = await db.select({ id: planItems.id }).from(planItems).where(eq(planItems.userId, userId));
  if (existing.length >= PLAN_ITEM_MAX) {
    throw new Error(`Keep the daily list to ${PLAN_ITEM_MAX} items.`);
  }

  const rows = await db
    .select({ position: planItems.position })
    .from(planItems)
    .where(eq(planItems.userId, userId))
    .orderBy(asc(planItems.position));
  const position = rows.length === 0 ? 0 : rows[rows.length - 1].position + 1;

  const inserted = await db
    .insert(planItems)
    .values({ userId, title, position, createdAt: new Date().toISOString() })
    .returning();
  return toItem(inserted[0]);
}

export async function renamePlanItem(userId: string, id: number, title: string): Promise<PlanItem | null> {
  await ensurePlanTables();
  const rows = await db
    .update(planItems)
    .set({ title })
    .where(and(eq(planItems.id, id), eq(planItems.userId, userId)))
    .returning();
  return rows[0] ? toItem(rows[0]) : null;
}

export async function movePlanItem(userId: string, id: number, direction: "up" | "down"): Promise<PlanItem[] | null> {
  await ensurePlanTables();
  const item = await ownedItem(userId, id);
  if (!item) return null;

  const ordered = await db
    .select()
    .from(planItems)
    .where(eq(planItems.userId, userId))
    .orderBy(asc(planItems.position), asc(planItems.id));
  const index = ordered.findIndex((row) => row.id === id);
  const next = index + (direction === "up" ? -1 : 1);
  if (next < 0 || next >= ordered.length) return ordered.map(toItem);

  const copy = ordered.slice();
  const [moved] = copy.splice(index, 1);
  copy.splice(next, 0, moved);
  for (let position = 0; position < copy.length; position += 1) {
    if (copy[position].position === position) continue;
    await db.update(planItems).set({ position }).where(eq(planItems.id, copy[position].id));
  }
  return copy.map((row, position) => ({ id: row.id, title: row.title, position }));
}

export async function deletePlanItem(userId: string, id: number): Promise<boolean> {
  await ensurePlanTables();
  await db.delete(planChecks).where(and(eq(planChecks.userId, userId), eq(planChecks.itemId, id)));
  const rows = await db
    .delete(planItems)
    .where(and(eq(planItems.id, id), eq(planItems.userId, userId)))
    .returning({ id: planItems.id });
  return rows.length > 0;
}

export async function setPlanCheck(userId: string, day: number, itemId: number, done: boolean) {
  await ensurePlanTables();
  if (!validDay(day)) throw new Error("That day is outside the 21.");
  const item = await ownedItem(userId, itemId);
  if (!item) return null;

  if (done) {
    await db.insert(planChecks).values({ userId, itemId, day }).onConflictDoNothing();
  } else {
    await db
      .delete(planChecks)
      .where(and(eq(planChecks.userId, userId), eq(planChecks.itemId, itemId), eq(planChecks.day, day)));
  }
  return true;
}

export async function setPlanDay(userId: string, day: number, complete: boolean) {
  await ensurePlanTables();
  if (!validDay(day)) throw new Error("That day is outside the 21.");
  const items = await db.select({ id: planItems.id }).from(planItems).where(eq(planItems.userId, userId));
  if (complete) {
    if (items.length > 0) {
      await db
        .insert(planChecks)
        .values(items.map((item) => ({ userId, itemId: item.id, day })))
        .onConflictDoNothing();
    }
  } else {
    await db.delete(planChecks).where(and(eq(planChecks.userId, userId), eq(planChecks.day, day)));
  }
  return true;
}

export async function savePlanNote(userId: string, day: number, note: string) {
  await ensurePlanTables();
  if (!validDay(day)) throw new Error("That day is outside the 21.");
  const now = new Date().toISOString();
  const existing = await db
    .select({ day: planNotes.day })
    .from(planNotes)
    .where(and(eq(planNotes.userId, userId), eq(planNotes.day, day)))
    .limit(1);

  if (existing[0]) {
    await db
      .update(planNotes)
      .set({ note, updatedAt: now })
      .where(and(eq(planNotes.userId, userId), eq(planNotes.day, day)));
  } else {
    await db.insert(planNotes).values({ userId, day, note, updatedAt: now });
  }
  return note;
}
