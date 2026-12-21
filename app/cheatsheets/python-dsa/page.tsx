import type { Metadata } from "next";
import { Swords } from "lucide-react";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { pythonDsaSheet } from "@/lib/cheatsheets/python-dsa";

export const metadata: Metadata = {
  title: "Python 3 DSA Weapons & Arena | DSA Coach",
  description: pythonDsaSheet.subtitle,
};

export default function PythonDsaCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={pythonDsaSheet}
      accent="indigo"
      icon={Swords}
      eyebrow="DSA · Python 3 Weapons & Big Tech Arena"
      placeholder="Search Python 3 weapons, templates or sites… (e.g. deque, most_common, AlgoZenith, Rippling, Fenwick)"
      related={{ href: "/cheatsheets/atcoder", label: "AtCoder & Practice Hub" }}
      singleColumn
      fullWidth
    />
  );
}
