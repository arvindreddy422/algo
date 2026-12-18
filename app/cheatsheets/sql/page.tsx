import type { Metadata } from "next";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { sqlSheet } from "@/lib/cheatsheets/sql";

export const metadata: Metadata = {
  title: "SQL Cheat Sheet | DSA Coach",
  description: sqlSheet.subtitle,
};

export default function SqlCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={sqlSheet}
      accent="sky"
      eyebrow="Cheat sheet · Standard SQL, MySQL, PostgreSQL"
      placeholder="Search clauses, functions or tasks… (e.g. left join, rank, upsert)"
      related={{ href: "/cheatsheets/postgresql", label: "PostgreSQL cheat sheet" }}
      singleColumn
    />
  );
}
