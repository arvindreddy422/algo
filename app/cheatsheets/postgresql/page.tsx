import type { Metadata } from "next";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { PG_VERSIONS, postgresqlSheet } from "@/lib/cheatsheets/postgresql";

export const metadata: Metadata = {
  title: "PostgreSQL Cheat Sheet | DSA Coach",
  description: postgresqlSheet.subtitle,
};

export default function PostgresCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={postgresqlSheet}
      accent="indigo"
      eyebrow="Cheat sheet · PostgreSQL 14 to 19"
      placeholder="Search psql, SQL or admin tasks… (e.g. \copy, jsonb, vacuum, pg_dump)"
      versions={PG_VERSIONS}
      versionLabel="PG"
      related={{ href: "/cheatsheets/sql", label: "SQL cheat sheet" }}
      singleColumn
    />
  );
}
