import type { Metadata } from "next";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { gitSheet } from "@/lib/cheatsheets/git";

export const metadata: Metadata = {
  title: "Git Cheat Sheet | DSA Coach",
  description: gitSheet.subtitle,
};

export default function GitCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={gitSheet}
      accent="orange"
      eyebrow="Cheat sheet · Branching, rebasing & workflows"
      placeholder="Search commands, flags or tasks… (e.g. rebase -i, undo commit, stash pop)"
      related={{ href: "/cheatsheets/bash", label: "Bash cheat sheet" }}
    />
  );
}
