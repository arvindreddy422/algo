import type { CheatSheet } from "@/lib/cheatsheets/types";
import { lldSectionsPart1 } from "@/lib/cheatsheets/lld/part1";
import { lldSectionsPart2 } from "@/lib/cheatsheets/lld/part2";
import { lldSectionsPart3 } from "@/lib/cheatsheets/lld/part3";
import { lldSectionsPart4 } from "@/lib/cheatsheets/lld/part4";
import { lldSectionsPart5 } from "@/lib/cheatsheets/lld/part5";

export const lldSheet: CheatSheet = {
  slug: "lld",
  title: "Python LLD Cheat Sheet",
  subtitle:
    "Daily revision in Python. OOP, SOLID, the patterns a requirement actually forces, and the hot path for each system. The taught path, basic to advanced, is the Low-level design section.",
  guideFile: "lld-guide.md",
  sections: [...lldSectionsPart1, ...lldSectionsPart2, ...lldSectionsPart3, ...lldSectionsPart4, ...lldSectionsPart5],
};
