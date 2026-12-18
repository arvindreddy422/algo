import type { DesignPage } from "./types";

export const rulesPages: DesignPage[] = [
  {
    n: 28,
    slug: "rules",
    part: "rules",
    title: "The rules to keep",
    kicker: "These are the decisions the earlier pages kept landing on. Use them as a checklist after you draw, not instead of drawing.",
    level: "core",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "A checklist is how you catch a design. It is not how you produce one. Draw from the scandal and the nouns, then walk this list and mark what you skipped. If a rule does not apply, say why in a sentence. “We always use UUIDs” is not a sentence that answers why.",
      },
      {
        type: "h",
        text: "Facts",
      },
      {
        type: "ul",
        items: [
          "Each fact has one home, unless it is a snapshot that must freeze or a cache you can rebuild. You know which of the two you created.",
          "A noun with its own life is a table. A repeating group is a child table, not `col_1`, `col_2`.",
          "Many-to-many is a pair table. The pair is the primary key unless something else must point at the link.",
          "Required is `NOT NULL`. Optional is null, not an empty string and not a magic id.",
          "A fixed small set is a check or an enum. A set the business will extend is a lookup table.",
        ],
      },
      {
        type: "h",
        text: "Keys",
      },
      {
        type: "ul",
        items: [
          "Inside one database, the primary key is `bigint GENERATED ALWAYS AS IDENTITY`.",
          "A UUID is version 7, and only when many places mint ids or the id must exist before the insert. Version 4 is for secrets, in their own table.",
          "A business identifier is unique. It is the primary key only when it is stable, short, and always present.",
          "Guessable ids are not authorization. A public id can be a second column.",
        ],
      },
      {
        type: "h",
        text: "Integrity and indexes",
      },
      {
        type: "ul",
        items: [
          "Foreign keys inside one database. You have chosen RESTRICT, CASCADE, or SET NULL on purpose.",
          "In PostgreSQL, you index the foreign key yourself.",
          "Composite indexes put equality columns first and the range or sort column last. They are built for a query you wrote down.",
          "A rule about a subset of rows is a partial unique index. Queries that use it include the same predicate.",
          "Money is minor units or numeric, with a currency. Instants are `timestamptz`. Floats are not money.",
        ],
      },
      {
        type: "h",
        text: "Lifetime",
      },
      {
        type: "ul",
        items: [
          "Hard-delete secrets, tokens, drafts, and anything you are obliged to erase.",
          "A cancelled or closed record is a status, not a delete.",
          "Soft delete is `deleted_at`, per table, with a partial unique index, one place that filters, and a purge. It is not a `char` of Y and N, and it is not the project default.",
          "Money movements and other facts you must be able to replay are append-only. A correction is a new row. A retry carries an idempotency key.",
        ],
      },
      {
        type: "h",
        text: "Growth",
      },
      {
        type: "ul",
        items: [
          "One relational database until a measured limit. Replicas for reads that can be slightly stale.",
          "A tenant column is in the unique keys and the foreign keys, not only in the queries you remembered.",
          "A second store is a copy with a job. Search, cache, and the warehouse are not the source of an order.",
          "You shard along a key your queries already filter by, and you do not join across it.",
        ],
      },
      {
        type: "callout",
        tone: "rule",
        title: "After every practice design",
        text: "Write three lines: which invariant is enforced by the database, which index serves the main screen, and what happens to the row when its life ends. If a line is vague, the design is not finished.",
      },
    ],
  },
  {
    n: 29,
    slug: "the-hour",
    part: "rules",
    title: "The interview hour",
    kicker: "They are grading whether you can start, whether you can refuse a bad fact, and whether you can say what you left out.",
    level: "practice",
    sources: [
      { label: "Database interviews on this site", href: "/interview/databases" },
    ],
    blocks: [
      {
        type: "p",
        text: "A design round is short. You will not finish a production schema. You can finish a story: the scandal, the nouns, the relationships, the keys, one delete decision, and the indexes for the queries they actually asked about. Narrate the story. Silence while you draw a perfect diagram reads as stuck. A wrong diagram you then correct out loud reads as a designer.",
      },
      {
        type: "h",
        text: "A clock that works",
      },
      {
        type: "ul",
        items: [
          "First few minutes: actors, and the one fact that would be a scandal. Ask what “delete” means in their product if they have not said. Ask whether ids are created in one database.",
          "Next: nouns with their own life, and the relationships as sentences. “A copy has one title. A loan is of one copy.” Throw out nouns that are only attributes.",
          "Middle: tables, primary keys, the foreign keys, the one unique or exclusion constraint that encodes the scandal. Mention bigint identity, and mention UUID only if they pushed you into multiple writers.",
          "Then: three queries in words, and the index each one uses. Equality columns, then the sort. Say you would confirm with a plan on real volume.",
          "If they scale it: what stays on one primary, what is a cache, what key you would shard by. Name what breaks, such as a transfer across two shards, instead of announcing a product name.",
          "Last: what you did not build. Reservations, search, multi-region. Leaving it out on purpose is a strength.",
        ],
      },
      {
        type: "h",
        text: "What strong answers sound like",
      },
      {
        type: "p",
        text: "They name the grain. “The loan points at a copy, not a title, because the library owns three copies.” They put the price on the line. They distinguish cancelled from deleted. They refuse a Y/N flag as a global policy and say where a timestamp would earn its place. They index foreign keys on Postgres and they do not index every column. They treat a sequence gap as normal. They say float is not money.",
      },
      {
        type: "p",
        text: "Weaker answers start with the store. “We’ll use Mongo, it’s web scale.” Or they start with the tool they like: UUIDs everywhere, soft delete everywhere, a jsonb column for the parts they did not want to model. Or they draw the screen: one table per page. When the interviewer says “two people buy the last item,” a weak answer adds a lock in prose and does not change the statement that writes the row.",
      },
      {
        type: "callout",
        tone: "say",
        title: "If you blank",
        text: "Go back to the scandal and say it in a sentence. Then name the two nouns it connects. You can rebuild the table from that. You cannot rebuild it from a list of column types.",
      },
      {
        type: "p",
        text: "The practice pages are the repetitions. For each one, close the reference, draw on paper or on the whiteboard, and write the three lines from the rules page: the invariant, the index, the end of the row’s life. Then open the reference and mark differences without defending them. The reference is one solid design, not the only legal one. A difference is interesting when your design allows a fact theirs forbids, or the reverse. Column names are not the point.",
      },
    ],
  },
];
