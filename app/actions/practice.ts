"use server";

import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { ensureProgressSchema } from "@/db/progressSchema";
import { practiceProblemProgress } from "@/db/schema";
import { getNextReviewDate } from "@/features/study/schedule";
import type { PracticeNotesPayload, PracticeProgressRecord, PracticeTrack } from "@/lib/practice/types";
import { getSessionUser } from "@/lib/sessionUser";
import type { ConfidenceLevel, ProblemStatus } from "@/types";

async function requireAdminId(): Promise<string | null> {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return null;
  return user.id;
}

function asConfidence(value: number | null | undefined): ConfidenceLevel | null {
  if (value === 1 || value === 2 || value === 3 || value === 4 || value === 5) return value;
  return null;
}

function emptyProgress(track: PracticeTrack, slug: string): PracticeProgressRecord {
  return {
    track,
    slug,
    status: "pending",
    attempts: 0,
    observations: "",
    approach: "",
    whatToUse: "",
    whatToAvoid: "",
    sketch: "",
    solveTime: 0,
    solvedAt: null,
    reviewDate: null,
    confidence: null,
  };
}

function toRecord(row: typeof practiceProblemProgress.$inferSelect): PracticeProgressRecord {
  return {
    track: row.track,
    slug: row.slug,
    status: row.status,
    attempts: row.attempts,
    observations: row.observations,
    approach: row.approach,
    whatToUse: row.whatToUse,
    whatToAvoid: row.whatToAvoid,
    sketch: row.sketch,
    solveTime: row.solveTime,
    solvedAt: row.solvedAt,
    reviewDate: row.reviewDate,
    confidence: asConfidence(row.confidence),
  };
}

export async function getPracticeProgressMap(
  track: PracticeTrack
): Promise<Record<string, PracticeProgressRecord>> {
  const userId = await requireAdminId();
  if (!userId) return {};

  await ensureProgressSchema();
  const rows = await db
    .select()
    .from(practiceProblemProgress)
    .where(and(eq(practiceProblemProgress.userId, userId), eq(practiceProblemProgress.track, track)));

  const map: Record<string, PracticeProgressRecord> = {};
  for (const row of rows) {
    map[row.slug] = toRecord(row);
  }
  return map;
}

export async function getPracticeProblemProgress(
  track: PracticeTrack,
  slug: string
): Promise<PracticeProgressRecord> {
  const userId = await requireAdminId();
  if (!userId) return emptyProgress(track, slug);

  await ensureProgressSchema();
  const [row] = await db
    .select()
    .from(practiceProblemProgress)
    .where(
      and(
        eq(practiceProblemProgress.userId, userId),
        eq(practiceProblemProgress.track, track),
        eq(practiceProblemProgress.slug, slug)
      )
    );

  return row ? toRecord(row) : emptyProgress(track, slug);
}

export async function savePracticeNotesAction(
  track: PracticeTrack,
  slug: string,
  notes: PracticeNotesPayload
): Promise<PracticeProgressRecord | null> {
  const userId = await requireAdminId();
  if (!userId) return null;

  await ensureProgressSchema();
  const existing = await getPracticeProblemProgress(track, slug);

  const nextValues = {
    observations: notes.observations,
    approach: notes.approach,
    whatToUse: notes.whatToUse,
    whatToAvoid: notes.whatToAvoid,
    sketch: notes.sketch,
  };

  await db
    .insert(practiceProblemProgress)
    .values({
      userId,
      track,
      slug,
      status: existing.status,
      attempts: existing.attempts,
      solveTime: existing.solveTime,
      solvedAt: existing.solvedAt,
      reviewDate: existing.reviewDate,
      confidence: existing.confidence,
      ...nextValues,
    })
    .onConflictDoUpdate({
      target: [practiceProblemProgress.userId, practiceProblemProgress.track, practiceProblemProgress.slug],
      set: nextValues,
    });

  return { ...existing, ...nextValues };
}

export async function updatePracticeStatusAction(
  track: PracticeTrack,
  slug: string,
  status: ProblemStatus
): Promise<PracticeProgressRecord | null> {
  const userId = await requireAdminId();
  if (!userId) return null;

  await ensureProgressSchema();
  const existing = await getPracticeProblemProgress(track, slug);

  await db
    .insert(practiceProblemProgress)
    .values({
      userId,
      track,
      slug,
      status,
      attempts: existing.attempts,
      observations: existing.observations,
      approach: existing.approach,
      whatToUse: existing.whatToUse,
      whatToAvoid: existing.whatToAvoid,
      sketch: existing.sketch,
      solveTime: existing.solveTime,
      solvedAt: existing.solvedAt,
      reviewDate: existing.reviewDate,
      confidence: existing.confidence,
    })
    .onConflictDoUpdate({
      target: [practiceProblemProgress.userId, practiceProblemProgress.track, practiceProblemProgress.slug],
      set: { status },
    });

  return { ...existing, status };
}

export async function markPracticeSolvedAction(
  track: PracticeTrack,
  slug: string,
  payload: PracticeNotesPayload & {
    timeSpent: number;
    confidence: ConfidenceLevel;
  }
): Promise<PracticeProgressRecord | null> {
  const userId = await requireAdminId();
  if (!userId) return null;

  await ensureProgressSchema();
  const existing = await getPracticeProblemProgress(track, slug);
  const now = new Date();
  const solvedAt = now.toISOString();
  const reviewDate = getNextReviewDate(payload.confidence, now);
  const nextAttempts = existing.attempts + 1;
  const nextSolveTime = existing.solveTime + Math.max(0, Math.round(payload.timeSpent));

  const nextState: PracticeProgressRecord = {
    track,
    slug,
    status: "solved",
    attempts: nextAttempts,
    observations: payload.observations,
    approach: payload.approach,
    whatToUse: payload.whatToUse,
    whatToAvoid: payload.whatToAvoid,
    sketch: payload.sketch,
    solveTime: nextSolveTime,
    solvedAt,
    reviewDate,
    confidence: payload.confidence,
  };

  await db
    .insert(practiceProblemProgress)
    .values({
      userId,
      ...nextState,
    })
    .onConflictDoUpdate({
      target: [practiceProblemProgress.userId, practiceProblemProgress.track, practiceProblemProgress.slug],
      set: {
        status: nextState.status,
        attempts: nextState.attempts,
        observations: nextState.observations,
        approach: nextState.approach,
        whatToUse: nextState.whatToUse,
        whatToAvoid: nextState.whatToAvoid,
        sketch: nextState.sketch,
        solveTime: nextState.solveTime,
        solvedAt: nextState.solvedAt,
        reviewDate: nextState.reviewDate,
        confidence: nextState.confidence,
      },
    });

  return nextState;
}
