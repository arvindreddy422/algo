import type { PracticeProblem } from "./types";
import { lldProblemsPart1 } from "./lld-part1";
import { lldProblemsPart2 } from "./lld-part2";

export const LLD_PRACTICE_PROBLEMS: PracticeProblem[] = [
  ...lldProblemsPart1,
  ...lldProblemsPart2,
];

export function getLldProblemBySlug(slug: string): PracticeProblem | null {
  return LLD_PRACTICE_PROBLEMS.find((p) => p.slug === slug) ?? null;
}
