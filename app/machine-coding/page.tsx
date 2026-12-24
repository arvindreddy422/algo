import type { Metadata } from "next";
import { MachineCodingLadder } from "@/components/learn/MachineCodingLadder";
import {
  CODE_REVIEW_DRILLS,
  COVERING_ARCHETYPES,
  highlightMachineCodingLadder,
  LADDER_TIERS,
  MACHINE_CODING_PROBLEMS,
} from "@/lib/learn/machine-coding";

export const metadata: Metadata = {
  title: "Machine Coding Ladder & PR Code Reviews | DSA Coach",
  description:
    "Minimal 15-problem compounding machine-coding covering set (replacing 45+ clones across Hello Interview, Educative, PracHub & LLDMastery) plus 6 PR code-review drills.",
};

export default async function MachineCodingPage() {
  const htmlById = await highlightMachineCodingLadder();
  return (
    <MachineCodingLadder
      tiers={LADDER_TIERS}
      problems={MACHINE_CODING_PROBLEMS}
      coveringArchetypes={COVERING_ARCHETYPES}
      codeReviewDrills={CODE_REVIEW_DRILLS}
      htmlById={htmlById}
    />
  );
}
