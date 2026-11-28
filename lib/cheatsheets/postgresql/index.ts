import type { CheatSheet } from "@/lib/cheatsheets/types";
import { pgSectionsPart1 } from "@/lib/cheatsheets/postgresql/part1";
import { pgSectionsPart2 } from "@/lib/cheatsheets/postgresql/part2";

export const postgresqlSheet: CheatSheet = {
  slug: "postgresql",
  title: "PostgreSQL Cheat Sheet",
  subtitle:
    "psql meta-commands, data types, queries, JSONB, indexes, EXPLAIN, VACUUM, roles, backups, replication and the SQLSTATE codes you will actually meet.",
  guideFile: "postgresql-guide.md",
  sections: [...pgSectionsPart1, ...pgSectionsPart2],
};

export const PG_VERSIONS = [14, 15, 16, 17, 18, 19];
