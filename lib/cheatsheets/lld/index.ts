import type { CheatSheet } from "@/lib/cheatsheets/types";
import { lldSectionsPart1 } from "@/lib/cheatsheets/lld/part1";
import { lldSectionsPart2 } from "@/lib/cheatsheets/lld/part2";
import { lldSectionsPart3 } from "@/lib/cheatsheets/lld/part3";
import { lldSectionsPart4 } from "@/lib/cheatsheets/lld/part4";

export const lldSheet: CheatSheet = {
  slug: "lld",
  title: "Python LLD Cheat Sheet",
  subtitle:
    "OOD interview rounds in Python: OOP, SOLID, twelve patterns, and the systems from parking lot through ride sharing — with the hot-path code to retype.",
  guideFile: "lld-guide.md",
  sections: [...lldSectionsPart1, ...lldSectionsPart2, ...lldSectionsPart3, ...lldSectionsPart4],
};
