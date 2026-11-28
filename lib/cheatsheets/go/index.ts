import type { CheatSheet } from "@/lib/cheatsheets/types";
import { goSectionsPart1 } from "@/lib/cheatsheets/go/part1";
import { goSectionsPart2 } from "@/lib/cheatsheets/go/part2";
import { goSectionsPart2b } from "@/lib/cheatsheets/go/part2b";
import { goSectionsPart3 } from "@/lib/cheatsheets/go/part3";

export const GO_VERSIONS = [1.21, 1.22, 1.23, 1.24, 1.25, 1.26, 1.27];

export const goSheet: CheatSheet = {
  slug: "go",
  title: "Go Cheat Sheet",
  subtitle:
    "Everyday Go, from slices and maps to goroutines, generics, net/http and the tools around a service. Snippets that need a release newer than Go 1.21 are marked, and the version menu hides what your go line cannot build.",
  guideFile: "go-guide.md",
  sections: [...goSectionsPart1, ...goSectionsPart2, ...goSectionsPart2b, ...goSectionsPart3],
};
