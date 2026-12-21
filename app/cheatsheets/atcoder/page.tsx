import type { Metadata } from "next";
import { Target } from "lucide-react";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { atcoderSheet } from "@/lib/cheatsheets/atcoder";

export const metadata: Metadata = {
  title: "AtCoder & Natural DSA Practice Playbook | DSA Coach",
  description: atcoderSheet.subtitle,
};

export default function AtCoderCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={atcoderSheet}
      accent="emerald"
      icon={Target}
      eyebrow="DSA · AtCoder & Practice Playbook"
      placeholder="Search AtCoder tiers, EDPC, PyPy3 or sites… (e.g. EDPC, Kenkoooo, USACO, VisuAlgo)"
      related={{ href: "/cheatsheets/python-dsa", label: "Python DSA Arsenal" }}
      singleColumn
      fullWidth
    />
  );
}
