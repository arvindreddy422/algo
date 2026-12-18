import { notInArray, sql } from "drizzle-orm";
import { db } from "./index";
import { sqlProblems, sqlPrerequisites } from "./schema";
import { SQL_PROBLEMS, SQL_PREREQUISITES } from "./sqlData";
import type { SqlSource } from "@/types";

let catalogSyncPromise: Promise<void> | null = null;

/** Upsert curated SQL problems & prerequisites so existing DBs get ordered catalog updates without losing user progress. */
export async function syncSqlCatalog() {
  await db.run(sql`
    CREATE TABLE IF NOT EXISTS sql_problems (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      topics TEXT NOT NULL,
      company_tags TEXT,
      url TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'LeetCode',
      prerequisite_topics TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      solve_time INTEGER DEFAULT 0,
      solved_at TEXT,
      review_date TEXT,
      confidence INTEGER
    )
  `);

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS sql_prerequisites (
      id INTEGER PRIMARY KEY,
      topic TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      doc_url TEXT,
      completed INTEGER NOT NULL DEFAULT 0
    )
  `);

  const sqlRows = SQL_PROBLEMS.map((p) => ({
    id: p.id,
    title: p.title,
    difficulty: p.difficulty as "Easy" | "Medium" | "Hard",
    topics: [...p.topics] as string[],
    companyTags: p.companyTags ? [...p.companyTags] : null,
    url: p.url,
    source: p.source as SqlSource,
    prerequisiteTopics: [...p.prerequisiteTopics] as string[],
    status: p.status as "pending",
    attempts: p.attempts,
  }));

  for (let i = 0; i < sqlRows.length; i += 50) {
    await db
      .insert(sqlProblems)
      .values(sqlRows.slice(i, i + 50))
      .onConflictDoUpdate({
        target: sqlProblems.id,
        set: {
          title: sql`excluded.title`,
          difficulty: sql`excluded.difficulty`,
          topics: sql`excluded.topics`,
          companyTags: sql`excluded.company_tags`,
          url: sql`excluded.url`,
          source: sql`excluded.source`,
          prerequisiteTopics: sql`excluded.prerequisite_topics`,
        },
      });
  }

  const validProblemIds = SQL_PROBLEMS.map((p) => p.id);
  await db.delete(sqlProblems).where(notInArray(sqlProblems.id, validProblemIds));

  await db
    .insert(sqlPrerequisites)
    .values(SQL_PREREQUISITES)
    .onConflictDoUpdate({
      target: sqlPrerequisites.id,
      set: {
        topic: sql`excluded.topic`,
        title: sql`excluded.title`,
        description: sql`excluded.description`,
        docUrl: sql`excluded.doc_url`,
      },
    });

  const validPrereqIds = SQL_PREREQUISITES.map((p) => p.id);
  await db.delete(sqlPrerequisites).where(notInArray(sqlPrerequisites.id, validPrereqIds));
}

/** Run catalog sync once per server process so reads always reflect the current ordered curriculum. */
export function ensureSqlCatalogSynced() {
  catalogSyncPromise ??= syncSqlCatalog().catch((error) => {
    catalogSyncPromise = null;
    throw error;
  });
  return catalogSyncPromise;
}
