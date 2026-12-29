import type { CheatSection } from "@/lib/cheatsheets/types";

export const pgSectionsPart1: CheatSection[] = [
  {
    id: "pg-local-psql",
    title: "Local Postgres & Essential psql",
    groups: [
      {
        title: "Docker & psql Essentials",
        snippets: [
          {
            title: "Start local Postgres & inspect",
            lang: "bash",
            desc: "Pin major version, mount persistent volume, and run psql meta-commands.",
            code: `docker run -d --name pg -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=app postgres:18
docker exec -it pg psql -U postgres -d app

\\dt                  -- list tables
\\d+ orders           -- columns, types, indexes, constraints
\\di+                 -- index sizes
\\x auto              -- expanded output for wide rows
\\timing on           -- print query execution time`,
          },
        ],
      },
    ],
  },
  {
    id: "pg-explain-indexes",
    title: "EXPLAIN & Zero-Downtime Indexes",
    groups: [
      {
        title: "Plan Inspection & Safe DDL",
        snippets: [
          {
            title: "EXPLAIN (ANALYZE, BUFFERS) + Safe Index",
            lang: "sql",
            desc: "Always verify BUFFERS (shared hit vs read) and estimated vs actual rows. Use CONCURRENTLY + lock_timeout in prod.",
            code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total_cents FROM orders
WHERE tenant_id = 42 AND status = 'paid'
ORDER BY created_at DESC LIMIT 20;

SET lock_timeout = '2s';
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_tenant_paid
ON orders (tenant_id, created_at DESC) INCLUDE (total_cents)
WHERE status = 'paid';`,
          },
        ],
      },
    ],
  },
];
