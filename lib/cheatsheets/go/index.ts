import type { CheatSheet } from "@/lib/cheatsheets/types";
import { goCoreSections } from "@/lib/cheatsheets/go/sections";
import { goRuntimeSections } from "@/lib/cheatsheets/go/runtime";

export const goSheet: CheatSheet = {
  slug: "go",
  title: "Go Cheat Sheet",
  subtitle: "Essential Go syntax, stdlib, concurrency, and production patterns — concise and to the point.",
  guideFile: "",
  sections: [...goCoreSections, ...goRuntimeSections],
};
