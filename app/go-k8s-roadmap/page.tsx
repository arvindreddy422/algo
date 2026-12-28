import type { Metadata } from "next";
import { GoK8sRoadmapView } from "@/components/roadmap/GoK8sRoadmapView";

export const metadata: Metadata = {
  title: "3-Month Go + Kubernetes Intensive Roadmap | DSA Coach",
  description:
    "12-week (22–26 hrs/wk) Go, Python DSA, PostgreSQL internals, CKAD-scope Kubernetes, Core HLD, and direct outreach sprint for 2 YOE backend engineers.",
};

export default function GoK8sRoadmapPage() {
  return <GoK8sRoadmapView />;
}
