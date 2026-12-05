import { db } from "./index";
import { problems, userStats, sqlProblems, sqlPrerequisites, users } from "./schema";
import { inArray, sql } from "drizzle-orm";
import { SQL_PROBLEMS, SQL_PREREQUISITES } from "./sqlData";
import { bootstrapAdminEmails } from "@/lib/auth";
import { ensureProgressSchema } from "./progressSchema";
// DSA catalog: Grind 169 + LeetCode FAQs + DSA in 15 Days (unique by LeetCode slug).
import PROBLEMS from "@/data/problems.json";

let initialized = false;
let userSchemaReady = false;

async function ensureUserAuthColumns() {
  if (userSchemaReady) return;

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      name TEXT,
      image TEXT,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL,
      password_hash TEXT,
      must_change_password INTEGER NOT NULL DEFAULT 0
    )
  `);

  try {
    await db.run(sql`ALTER TABLE users ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 0`);
  } catch { /* column already exists */ }

  try {
    await db.run(sql`CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email)`);
  } catch { /* duplicates or index already present */ }

  const owners = bootstrapAdminEmails();
  if (owners.length > 0) {
    await db.update(users).set({ role: "admin" }).where(inArray(users.email, owners));
  }

  userSchemaReady = true;
}

export async function initDb() {
  await ensureUserAuthColumns();
  if (initialized) return;
  initialized = true;

  // Create tables if they don't exist
  await db.run(sql`
    CREATE TABLE IF NOT EXISTS problems (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      topics TEXT NOT NULL,
      company_tags TEXT,
      url TEXT NOT NULL,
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
    CREATE TABLE IF NOT EXISTS user_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      daily_goal INTEGER NOT NULL DEFAULT 3,
      streak INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT,
      problem_order TEXT NOT NULL DEFAULT 'EasyFirst'
    )
  `);

  // Add problem_order column if it doesn't exist (migration for existing DBs)
  try {
    await db.run(sql`ALTER TABLE user_stats ADD COLUMN problem_order TEXT NOT NULL DEFAULT 'EasyFirst'`);
  } catch { /* column already exists */ }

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

  // Seed DSA problems (INSERT OR IGNORE so existing user progress is preserved)
  const rows = PROBLEMS.map((p) => ({
    id: p.id,
    title: p.title,
    difficulty: p.difficulty as "Easy" | "Medium" | "Hard",
    topics: [...p.topics] as string[],
    companyTags: null,
    url: p.url,
    status: p.status as "pending",
    attempts: p.attempts,
  }));

  await db.insert(problems).values(rows).onConflictDoNothing();

  // Seed SQL problems
  const sqlRows = SQL_PROBLEMS.map((p) => ({
    id: p.id,
    title: p.title,
    difficulty: p.difficulty as "Easy" | "Medium" | "Hard",
    topics: [...p.topics] as string[],
    companyTags: null,
    url: p.url,
    source: p.source as "LeetCode" | "DataLemur" | "StratasScratch" | "Conceptual",
    prerequisiteTopics: [...(p.prerequisiteTopics || [])] as string[],
    status: p.status as "pending",
    attempts: p.attempts,
  }));

  await db.insert(sqlProblems).values(sqlRows).onConflictDoNothing();

  // Seed SQL prerequisites
  await db.insert(sqlPrerequisites).values(SQL_PREREQUISITES).onConflictDoNothing();

  await ensureProgressSchema();

  // Seed default user stats if none exist
  const existing = await db.select().from(userStats).limit(1);
  if (existing.length === 0) {
    await db.insert(userStats).values({ dailyGoal: 3, streak: 0 });
  }

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS daily_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      url TEXT,
      approach TEXT NOT NULL,
      notes TEXT,
      difficulty TEXT,
      topic TEXT,
      log_date TEXT NOT NULL,
      added_by TEXT NOT NULL,
      updated_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  await db.run(sql`
    CREATE INDEX IF NOT EXISTS daily_logs_log_date_idx ON daily_logs (log_date)
  `);

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS vault_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      parent_id INTEGER,
      title TEXT NOT NULL,
      kind TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  await db.run(sql`
    CREATE INDEX IF NOT EXISTS vault_notes_user_idx ON vault_notes (user_id, parent_id)
  `);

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

  await copyLegacyProgress();
}

async function copyLegacyProgress() {
  let userId: string | undefined;
  try {
    const existingUsers = await db.select({ id: users.id }).from(users).limit(1);
    userId = existingUsers[0]?.id;
  } catch {
    return;
  }
  if (!userId) return;

  await db.run(sql`
    INSERT OR IGNORE INTO problem_progress (user_id, problem_id, status, attempts, notes, solve_time, solved_at, review_date, confidence)
    SELECT ${userId}, id, status, attempts, notes, solve_time, solved_at, review_date, confidence
    FROM problems
    WHERE status != 'pending'
       OR ifnull(attempts, 0) > 0
       OR notes IS NOT NULL
       OR solved_at IS NOT NULL
       OR review_date IS NOT NULL
  `);

  await db.run(sql`
    INSERT OR IGNORE INTO sql_problem_progress (user_id, problem_id, status, attempts, notes, solve_time, solved_at, review_date, confidence)
    SELECT ${userId}, id, status, attempts, notes, solve_time, solved_at, review_date, confidence
    FROM sql_problems
    WHERE status != 'pending'
       OR ifnull(attempts, 0) > 0
       OR notes IS NOT NULL
       OR solved_at IS NOT NULL
       OR review_date IS NOT NULL
  `);

  await db.run(sql`
    INSERT OR IGNORE INTO sql_prerequisite_progress (user_id, prerequisite_id, completed)
    SELECT ${userId}, id, completed FROM sql_prerequisites WHERE completed = 1
  `);

  await db.run(sql`UPDATE user_stats SET user_id = ${userId} WHERE user_id IS NULL`);
}
