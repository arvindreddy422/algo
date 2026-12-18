import type { Metadata } from "next";
import { Swords } from "lucide-react";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { pythonDsaSheet } from "@/lib/cheatsheets/python-dsa";

export const metadata: Metadata = {
  title: "Python DSA Weapons & Arena | DSA Coach",
  description: pythonDsaSheet.subtitle,
};

export default function PythonDsaCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={pythonDsaSheet}
      accent="indigo"
      icon={Swords}
      eyebrow="DSA · Weapons & Big Tech Arena"
      placeholder="Search weapons, patterns or companies… (e.g. heap, bisect, Google, Rippling, DSU, Fenwick)"
      related={{ href: "/", label: "DSA Dashboard" }}
      singleColumn
    />
  );
}
