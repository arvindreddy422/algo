import type { Metadata } from "next";
import { Boxes } from "lucide-react";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { kubernetesSheet } from "@/lib/cheatsheets/kubernetes";

export const metadata: Metadata = {
  title: "Kubernetes (Practical Backend Basics) | DSA Coach",
  description: kubernetesSheet.subtitle,
};

export default function KubernetesCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={kubernetesSheet}
      accent="cyan"
      icon={Boxes}
      eyebrow="Cheat sheet · Workloads, Probes, Gateway API & Triage"
      placeholder="Search Kubernetes… (e.g. readinessProbe, Gateway API, HPA, CrashLoopBackOff, OOMKilled)"
      related={{ href: "/cheatsheets/github-actions", label: "GitHub Actions Deep Dive" }}
      singleColumn
    />
  );
}
