import type { Metadata } from "next";
import { ScrollText } from "lucide-react";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { GoToolbox } from "@/components/cheatsheet/GoToolbox";
import { GO_VERSIONS, goSheet } from "@/lib/cheatsheets/go";

export const metadata: Metadata = {
  title: "Go Cheat Sheet | DSA Coach",
  description: goSheet.subtitle,
};

export default function GoCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={goSheet}
      accent="cyan"
      icon={ScrollText}
      eyebrow="Cheat sheet · Go 1.21 to 1.27"
      placeholder="Search Go… (e.g. slice cap, errors.Is, select, go test -race)"
      versions={GO_VERSIONS}
      versionLabel="Go"
      tools={<GoToolbox />}
    />
  );
}
