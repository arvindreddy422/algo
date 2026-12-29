import type { PracticeProblem } from "./types";
import { goProblemsPart1 } from "./go-part1";
import { goProblemsPart2 } from "./go-part2";

export const GO_PRACTICE_PROBLEMS: PracticeProblem[] = [
  ...goProblemsPart1,
  ...goProblemsPart2,
];

export function getGoProblemBySlug(slug: string): PracticeProblem | null {
  return GO_PRACTICE_PROBLEMS.find((p) => p.slug === slug) ?? null;
}
