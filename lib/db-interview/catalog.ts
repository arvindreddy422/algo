import { Boxes, Gauge, HardDrive, Lock, Network, ShieldAlert, Table2 } from "lucide-react";
import type { DbTopic, Phase } from "./types";
import { sqlConcepts } from "./topics/sql";
import { schemaConcepts } from "./topics/schema";
import { indexingConcepts } from "./topics/indexing";
import { concurrencyConcepts } from "./topics/concurrency";
import { storageConcepts } from "./topics/storage";
import { scaleConcepts } from "./topics/scale";
import { backendOpsConcepts } from "./topics/backend-ops";

const REQUIRED: Phase[] = ["Problem", "Workable fix", "Still costly", "Optimal"];

function checkTopic(topic: DbTopic): DbTopic {
  const ids = new Set<string>();
  for (const concept of topic.concepts) {
    if (ids.has(concept.id)) {
      throw new Error(`Duplicate concept id ${topic.slug}/${concept.id}`);
    }
    ids.add(concept.id);
    if (!/^[a-z0-9-]+$/.test(concept.id)) {
      throw new Error(`Concept id must be a URL fragment: ${concept.id}`);
    }
    const phases = concept.rungs.map((rung) => rung.phase);
    if (phases[0] !== "Problem") {
      throw new Error(`${concept.id} must open with the problem`);
    }
    for (const phase of REQUIRED) {
      if (!phases.includes(phase)) {
        throw new Error(`${concept.id} is missing a "${phase}" rung`);
      }
    }
    const sde1At = concept.rungs.findIndex((rung) => rung.bar === "sde1");
    const sde2At = concept.rungs.findIndex((rung) => rung.bar === "sde2");
    if (sde1At < 0 || sde2At < 0) {
      throw new Error(`${concept.id} needs an SDE-1 bar and an SDE-2 bar`);
    }
    if (sde1At > sde2At) {
      throw new Error(`${concept.id} marks SDE-2 before SDE-1`);
    }
    const optimal = concept.rungs.find((rung) => rung.phase === "Optimal");
    if (!optimal?.tradeoff) {
      throw new Error(`${concept.id} optimal rung needs the remaining tradeoff`);
    }
  }
  return topic;
}

export const dbTopics: DbTopic[] = [
  checkTopic({
    n: 1,
    slug: "sql-queries",
    short: "SQL",
    title: "SQL and query writing",
    blurb: "The right rows, then the plan you can still explain when the table is large.",
    sde1: "Bug-free joins, aggregates, basic subqueries, and CRUD. Know when a join drops rows or multiplies them.",
    sde2: "Window functions, recursive CTEs, and refactoring a query that is correct and too expensive.",
    icon: Table2,
    concepts: sqlConcepts,
  }),
  checkTopic({
    n: 2,
    slug: "schema-design",
    short: "Schema",
    title: "Schema design and data modeling",
    blurb: "A normal model of the business, then the copies and partitions you add with your eyes open.",
    sde1: "Third normal form, foreign keys, and a basic entity model. Say which anomaly a column placement removes.",
    sde2: "Denormalize on purpose, isolate tenants, and partition a table that is too big to vacuum or drop in place.",
    icon: Boxes,
    concepts: schemaConcepts,
  }),
  checkTopic({
    n: 3,
    slug: "indexing",
    short: "Indexing",
    title: "Indexing and query optimization",
    blurb: "Why a scan is slow, then the index order and the plan that prove you fixed the right thing.",
    sde1: "A single-column index on the selective predicate, and a sequential scan named as a full read of the table.",
    sde2: "Composite order, covering indexes, and EXPLAIN ANALYZE: scan type, join algorithm, and estimated versus actual rows.",
    icon: Gauge,
    concepts: indexingConcepts,
  }),
  checkTopic({
    n: 4,
    slug: "concurrency",
    short: "Concurrency",
    title: "Transactions, concurrency, and locking",
    blurb: "The double-booked seat, then the isolation level and the lock that match the invariant.",
    sde1: "ACID in plain language and the lost update: two transactions deciding from the same read.",
    sde2: "Isolation levels, MVCC, optimistic versus pessimistic locking, and deadlock prevention.",
    icon: Lock,
    concepts: concurrencyConcepts,
  }),
  checkTopic({
    n: 5,
    slug: "storage-engines",
    short: "Storage",
    title: "PostgreSQL storage, WAL & autovacuum",
    blurb: "Heap pages, ctid, B-tree vs GIN/GiST/BRIN, shared_buffers, HOT updates, WAL checkpoints, and MVCC vacuum.",
    sde1: "Shared_buffers caches hot pages. Updates create dead tuples until VACUUM marks space reusable.",
    sde2: "Heap + ctid, HOT updates, GIN/GiST/BRIN choices, WAL full_page_writes, visibility map, and wraparound.",
    icon: HardDrive,
    concepts: storageConcepts,
  }),
  checkTopic({
    n: 6,
    slug: "backend-ops",
    short: "Migrations & Drills",
    title: "Zero-downtime migrations, PITR & incident drills",
    blurb: "Expand-and-contract DDL, physical WAL backups/PITR, and step-by-step live Postgres outage triage.",
    sde1: "CONCURRENTLY indexes, lock_timeout, pg_dump vs physical PITR, and inspecting pg_stat_activity.",
    sde2: "CHECK NOT VALID + VALIDATE, PITR replay, and live drills: '10x latency spike' & 'table locked after deploy'.",
    icon: ShieldAlert,
    concepts: backendOpsConcepts,
  }),
  checkTopic({
    n: 7,
    slug: "distributed-scale",
    short: "Scale",
    title: "PostgreSQL scaling, pooling, replicas & caching",
    blurb: "Replicas, LSN lag, PgBouncer pooling, N+1 batching, cache invalidation, and transactional outbox.",
    sde1: "Cache-aside + N+1 fixes, in-process pooling, and read-your-writes from primary after writes.",
    sde2: "PgBouncer transaction pooling, LSN-based replica routing, partitioning vs sharding, stampedes, and outbox.",
    icon: Network,
    concepts: scaleConcepts,
  }),
];

export function dbTopicBySlug(slug: string) {
  return dbTopics.find((topic) => topic.slug === slug) ?? null;
}

export function dbTopicNeighbors(slug: string) {
  const index = dbTopics.findIndex((topic) => topic.slug === slug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? dbTopics[index - 1] : null,
    next: index < dbTopics.length - 1 ? dbTopics[index + 1] : null,
  };
}

export function dbConceptCount() {
  return dbTopics.reduce((sum, topic) => sum + topic.concepts.length, 0);
}
