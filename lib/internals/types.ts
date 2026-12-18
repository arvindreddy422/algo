export const PARTS = [
  { id: "map", title: "The map", short: "Map" },
  { id: "storage", title: "Pages and memory", short: "Storage" },
  { id: "indexes", title: "Indexes", short: "Indexes" },
  { id: "plans", title: "Reading a plan", short: "Plans" },
  { id: "concurrency", title: "Transactions and locks", short: "Locks" },
  { id: "durability", title: "Durability and cleanup", short: "Durability" },
  { id: "load", title: "PostgreSQL under load", short: "Load" },
  { id: "engines", title: "Which engine", short: "Engines" },
  { id: "interview", title: "Interview questions", short: "Interview" },
] as const;

export type PartId = (typeof PARTS)[number]["id"];

export type Level = "foundation" | "core" | "advanced" | "interview";

export type FigureId =
  | "heap"
  | "buffer"
  | "btree"
  | "composite"
  | "covering"
  | "plan"
  | "snapshot"
  | "locks"
  | "queue"
  | "wal"
  | "hot"
  | "pool"
  | "lsm"
  | "clock_sweep"
  | "innodb_vs_pg"
  | "lock_queue"
  | "wal_group_commit";

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "sql"; code: string; caption?: string }
  | { type: "py"; code: string; caption?: string }
  | { type: "plan"; code: string; caption?: string }
  | { type: "callout"; tone: "rule" | "trap" | "say"; title: string; text: string }
  | { type: "figure"; id: FigureId; caption: string }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] }
  | {
      type: "qa";
      level: "sde1" | "sde2" | "sde3";
      q: string;
      a: string;
      sql?: string;
      plan?: string;
    };

export type Source = { label: string; href: string };

export type BookPage = {
  n: number;
  slug: string;
  part: PartId;
  title: string;
  kicker: string;
  level: Level;
  blocks: Block[];
  sources: Source[];
};
