import type { Metadata } from "next";
import { getPracticeProgressMap } from "@/app/actions/practice";
import { PracticeArenaList } from "@/components/practice/PracticeArenaList";
import { GO_PRACTICE_PROBLEMS } from "@/lib/practice/go-problems";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Go Machine Coding Arena | DSA Coach",
  description:
    "34 end-to-end Go muscle-memory & interview drills (Concurrency, HTTP, gRPC & Streaming, Postgres/Redis, K8s Operators, OTel/pprof & Live Debugging) with runnable local Go tests.",
};

export default async function GoPracticePage() {
  const progressMap = await getPracticeProgressMap("go");

  return (
    <PracticeArenaList
      track="go"
      eyebrow="Go Daily Execution Arena · Fundamentals to Cloud-Native"
      title="Go Coding & Interview Arena (34 Runnable Drills)"
      subtitle="Build interview & daily-job muscle memory: start with Tier 0 warmups, solve end-to-end problems locally inside `go-drills/` with `go test -race ./...`, and unlock the theory behind every line."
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
        title: "Go Fundamentals & Muscle-Memory Warmups (6 Core Drills)",
        description:
          "Slice aliasing, nil maps, typed-nil errors, defer loops, io.Reader streaming, channel axioms, -race/pprof, and Postgres/Redis/Protobuf/eBPF quick-checks.",
        cta: "Open Warmups",
      }}
      referenceLinks={[
        { label: "Warmup Prerequisites", href: "/go-practice/prerequisites" },
        { label: "Live Docker/gRPC/EKS Labs", href: "/labs" },
        { label: "Go Study Path", href: "/golang" },
        { label: "Go Interview Bank", href: "/interview/golang" },
        { label: "Behavioral (6 STAR Stories)", href: "/interview/behavioral" },
        { label: "Go Cheat Sheet", href: "/cheatsheets/go" },
      ]}
      problems={GO_PRACTICE_PROBLEMS}
      progressMap={progressMap}
    />
  );
}
