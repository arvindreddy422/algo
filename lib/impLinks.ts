import { and, asc, desc, eq, like, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { impLinks } from "@/db/schema";
import { normalizeUrl } from "@/lib/dailyLogs";

export type ImpLink = {
  id: number;
  title: string;
  url: string;
  createdAt: string;
  updatedAt: string;
};

export { normalizeUrl };

const TITLE_MAX = 200;
const URL_MAX = 2000;

let ready: Promise<void> | null = null;

function ensureImpLinksTable() {
  ready ??= (async () => {
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS imp_links (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);
    await db.run(sql`
      CREATE INDEX IF NOT EXISTS imp_links_user_idx ON imp_links (user_id, updated_at)
    `);
  })();
  return ready;
}

function toLink(row: typeof impLinks.$inferSelect): ImpLink {
  return {
    id: row.id,
    title: row.title,
    url: row.url,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function cleanTitle(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const title = value.replace(/\s+/g, " ").trim().slice(0, TITLE_MAX);
  return title || null;
}

export function cleanUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const url = normalizeUrl(value);
  if (!url || url.length > URL_MAX) return null;
  return url;
}

function searchPattern(q: string) {
  return `%${q.replace(/[%_]/g, "")}%`;
}

export async function listImpLinks(userId: string, q?: string): Promise<ImpLink[]> {
  await ensureImpLinksTable();
  const conditions = [eq(impLinks.userId, userId)];
  if (q) {
    const pattern = searchPattern(q);
    conditions.push(or(like(impLinks.title, pattern), like(impLinks.url, pattern))!);
  }

  const rows = await db
    .select()
    .from(impLinks)
    .where(and(...conditions))
    .orderBy(desc(impLinks.updatedAt), asc(impLinks.title), desc(impLinks.id));

  return rows.map(toLink);
}

export async function createImpLink(
  userId: string,
  input: { title: string; url: string }
): Promise<ImpLink> {
  await ensureImpLinksTable();
  const now = new Date().toISOString();
  const result = await db
    .insert(impLinks)
    .values({
      userId,
      title: input.title,
      url: input.url,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return toLink(result[0]);
}

export async function updateImpLink(
  userId: string,
  id: number,
  input: { title?: string; url?: string }
): Promise<ImpLink | null> {
  await ensureImpLinksTable();
  const patch: Partial<typeof impLinks.$inferInsert> = {
    updatedAt: new Date().toISOString(),
  };
  if (input.title != null) patch.title = input.title;
  if (input.url != null) patch.url = input.url;

  const result = await db
    .update(impLinks)
    .set(patch)
    .where(and(eq(impLinks.id, id), eq(impLinks.userId, userId)))
    .returning();

  return result[0] ? toLink(result[0]) : null;
}

export async function deleteImpLink(userId: string, id: number): Promise<boolean> {
  await ensureImpLinksTable();
  const result = await db
    .delete(impLinks)
    .where(and(eq(impLinks.id, id), eq(impLinks.userId, userId)))
    .returning({ id: impLinks.id });
  return result.length > 0;
}
