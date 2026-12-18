export const PARTS = [
  {
    id: "method",
    title: "How a design starts",
    short: "How to start",
    slugs: ["what-a-schema-is", "before-the-tables", "one-library"],
  },
  {
    id: "model",
    title: "The model",
    short: "The model",
    slugs: ["relationships", "normalization", "copies-on-purpose"],
  },
  {
    id: "identity",
    title: "Identity",
    short: "Sequences and UUIDs",
    slugs: ["sequences", "uuids", "natural-keys"],
  },
  {
    id: "integrity",
    title: "What the database refuses",
    short: "Constraints",
    slugs: ["foreign-keys", "checks-and-uniqueness", "money-and-time"],
  },
  {
    id: "indexes",
    title: "Indexes",
    short: "Indexes",
    slugs: ["why-an-index", "the-index-you-create"],
  },
  {
    id: "lifetime",
    title: "Delete, status, and history",
    short: "Delete or keep",
    slugs: ["hard-delete", "soft-delete", "history"],
  },
  {
    id: "patterns",
    title: "Patterns you will meet again",
    short: "Patterns",
    slugs: ["orders", "stock", "shapes", "polymorphism-and-json", "outbox-and-queues", "tenants"],
  },
  {
    id: "systems",
    title: "From a small system to a large one",
    short: "Small to large",
    slugs: ["three-systems", "which-database", "partitioning-and-sharding", "zero-downtime-migrations"],
  },
  {
    id: "rules",
    title: "Rules and the interview",
    short: "Rules",
    slugs: ["rules", "the-hour"],
  },
  {
    id: "practice",
    title: "Practice, then compare",
    short: "Practice",
    slugs: [
      "practice-library",
      "practice-school",
      "practice-clinic",
      "practice-restaurant",
      "practice-chat",
      "practice-urls",
      "practice-rides",
      "practice-expenses",
      "practice-desk",
      "practice-billing",
      "practice-ledger",
      "practice-rbac",
      "practice-feed",
    ],
  },
] as const;

export type PartId = (typeof PARTS)[number]["id"];

export function outlinePages() {
  return PARTS.flatMap((part) => part.slugs.map((slug) => ({ part: part.id, slug })));
}
