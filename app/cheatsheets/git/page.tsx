import type { Metadata } from "next";
import { CommandSheet } from "@/components/cheatsheet/CommandSheet";
import { gitSheet } from "@/lib/cheatsheets/git";

export const metadata: Metadata = {
  title: "Git Cheat Sheet | DSA Coach",
  description: gitSheet.subtitle,
};

export default function GitCheatSheetPage() {
  return (
    <CommandSheet
      sheet={gitSheet}
      tone="orange"
      related={{ href: "/cheatsheets/bash", label: "Linux & Bash cheat sheet" }}
    />
  );
}
