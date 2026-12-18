import type { CheatSheet } from "@/lib/cheatsheets/types";
import { systemDesignSectionsPart1 } from "@/lib/cheatsheets/system-design/part1";
import { systemDesignSectionsPart2 } from "@/lib/cheatsheets/system-design/part2";
import { systemDesignSectionsPart3 } from "@/lib/cheatsheets/system-design/part3";
import { systemDesignSectionsPart4 } from "@/lib/cheatsheets/system-design/part4";

export const systemDesignSheet: CheatSheet = {
  slug: "system-design",
  title: "System Design Cheat Sheet",
  subtitle:
    "System Design Roadmap 2026: foundations, core building blocks (load balancing, caching, databases, messaging), then design thinking, patterns, and practice systems.",
  guideFile: "system-design-guide.md",
  sections: [
    ...systemDesignSectionsPart1,
    ...systemDesignSectionsPart2,
    ...systemDesignSectionsPart3,
    ...systemDesignSectionsPart4,
  ],
};
