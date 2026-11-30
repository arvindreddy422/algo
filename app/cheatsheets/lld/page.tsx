import type { Metadata } from "next";
import { Boxes } from "lucide-react";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { lldSheet } from "@/lib/cheatsheets/lld";

export const metadata: Metadata = {
  title: "Python LLD Cheat Sheet | DSA Coach",
  description: lldSheet.subtitle,
};

export default function LldCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={lldSheet}
      accent="indigo"
      icon={Boxes}
      eyebrow="Cheat sheet · OOD & low-level design"
      placeholder="Search patterns, systems or classes… (e.g. Strategy, parking, Wallet, SOLID)"
      related={{ href: "/pdfs?file=python-lld-daily-revision.pdf", label: "LLD PDF notes" }}
    />
  );
}
