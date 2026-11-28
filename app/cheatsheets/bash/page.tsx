import type { Metadata } from "next";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { bashSheet } from "@/lib/cheatsheets/bash";

export const metadata: Metadata = {
  title: "Bash Cheat Sheet | DSA Coach",
  description: bashSheet.subtitle,
};

export default function BashCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={bashSheet}
      accent="emerald"
      eyebrow="Cheat sheet · Scripts, loops & arrays"
      placeholder="Search commands, syntax or tasks… (e.g. grep -r, array, trap, chmod)"
      related={{ href: "/cheatsheets/git", label: "Git cheat sheet" }}
    />
  );
}
