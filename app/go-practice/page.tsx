import type { Metadata } from "next";
import { getPracticeProgressMap } from "@/app/actions/practice";
import { PracticeArenaList } from "@/components/practice/PracticeArenaList";
import { GO_PRACTICE_PROBLEMS } from "@/lib/practice/go-problems";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Go Machine Coding Arena | DSA Coach",
  description:
    "Daily Golang concurrency & backend machine coding practice (Beginner to Capstone) with interviewer conversation, FR/NFR, progressive hints, IDE notes, and rating-based revision.",
};

export default async function GoPracticePage() {
  const progressMap = await getPracticeProgressMap("go");

  return (
    <PracticeArenaList
      track="go"
      eyebrow="Round 2 Go Concurrency & Backend · Admin Practice"
      title="Go Machine Coding Arena (1 Problem / Day)"
      subtitle="Build Go concurrency muscle memory from Beginner goroutine handoffs to Deep rate limiters, circuit breakers, deadlock-free ledgers, and gateways. Write your plan, code in your IDE with `go test -race`, and rate 1–5 for spaced review."
      baseHref="/go-practice"
      referenceLinks={[
        { label: "Go Study Path", href: "/golang" },
        { label: "Go Concurrency Labs", href: "/go-concurrency-labs" },
        { label: "Go Machine Coding (Runnable)", href: "/go-machine-coding" },
        { label: "Go Interview Bank", href: "/interview/golang" },
        { label: "Flagship Blueprint", href: "/projects-blueprint" },
      ]}
      problems={GO_PRACTICE_PROBLEMS}
      progressMap={progressMap}
    />
  );
}
