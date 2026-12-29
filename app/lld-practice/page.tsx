import type { Metadata } from "next";
import { getPracticeProgressMap } from "@/app/actions/practice";
import { PracticeArenaList } from "@/components/practice/PracticeArenaList";
import { LLD_PRACTICE_PROBLEMS } from "@/lib/practice/lld-problems";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "LLD Practice Arena | DSA Coach",
  description:
    "Daily low-level design practice arena (Beginner to Capstone) with interviewer conversation, FR/NFR, multi-level hints, structured workspace, and rating-based spaced repetition.",
};

export default async function LldPracticePage() {
  const progressMap = await getPracticeProgressMap("lld");

  return (
    <PracticeArenaList
      track="lld"
      eyebrow="Daily Machine Coding & OOD · Admin Practice"
      title="LLD Practice Arena (1 Problem / Day)"
      subtitle="Pick one problem a day from Beginner to Capstone. Read the interviewer prompt & clarifying Q&A, record your observations, approach, and what to use vs. avoid, then rate 1–5 to schedule spaced revision."
      baseHref="/lld-practice"
      referenceLinks={[
        { label: "LLD Study Book", href: "/lld" },
        { label: "Machine Coding Ladder (Code)", href: "/machine-coding" },
        { label: "Python LLD Guide", href: "/lld-guide" },
        { label: "LLD Cheatsheet", href: "/cheatsheets/lld" },
      ]}
      problems={LLD_PRACTICE_PROBLEMS}
      progressMap={progressMap}
    />
  );
}
