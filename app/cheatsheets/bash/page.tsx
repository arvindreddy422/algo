import type { Metadata } from "next";
import { CommandSheet } from "@/components/cheatsheet/CommandSheet";
import { bashSheet } from "@/lib/cheatsheets/bash";

export const metadata: Metadata = {
  title: "Linux & Bash Cheat Sheet | DSA Coach",
  description: bashSheet.subtitle,
};

export default function BashCheatSheetPage() {
  return (
    <CommandSheet
      sheet={bashSheet}
      tone="emerald"
      related={{ href: "/cheatsheets/git", label: "Git cheat sheet" }}
    />
  );
}
