import type { Metadata } from "next";
import { getPracticeProgressMap } from "@/app/actions/practice";
import { PracticeArenaList } from "@/components/practice/PracticeArenaList";
import { GO_PRACTICE_PROBLEMS } from "@/lib/practice/go-problems";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Go Machine Coding Arena | DSA Coach",
  description:
    "30 end-to-end Go muscle-memory & interview drills (Concurrency, HTTP, gRPC & Streaming, K8s Reconcilers, OTel/pprof & Live Debugging) with start-to-end checklists and theory unlocked.",
};

export default async function GoPracticePage() {
  const progressMap = await getPracticeProgressMap("go");

  return (
    <PracticeArenaList
      track="go"
      eyebrow="Go Daily Execution Arena · Fundamentals to Cloud-Native"
      title="Go Coding & Interview Arena (30 End-to-End Drills)"
      subtitle="Build interview & daily-job muscle memory: start with Tier 0 prerequisites, solve end-to-end problems across Concurrency, HTTP, gRPC/Streaming, K8s/DevOps, and Live Debugging with `go test -race`, and unlock the theory behind every line."
      baseHref="/go-practice"
      domainOptions={[
        "Concurrency",
        "HTTP & APIs",
        "gRPC & Streaming",
        "K8s & DevOps",
        "Perf & Debugging",
      ]}
      prerequisitesBanner={{
        href: "/go-practice/prerequisites",
        badge: "Step 0 · Start Here First",
        title: "Go Fundamentals & Muscle-Memory Warmups (5 Core Drills)",
        description:
          "Slice aliasing, nil maps, typed-nil errors, defer loops, io.Reader streaming, channel axioms, and -race/benchmark warmups you need cold before Problem #01.",
        cta: "Open Warmups",
      }}
      referenceLinks={[
        { label: "Warmup Prerequisites", href: "/go-practice/prerequisites" },
        { label: "Go Study Path", href: "/golang" },
        { label: "Go Interview Bank", href: "/interview/golang" },
        { label: "Go Cheat Sheet", href: "/cheatsheets/go" },
      ]}
      problems={GO_PRACTICE_PROBLEMS}
      progressMap={progressMap}
    />
  );
}
