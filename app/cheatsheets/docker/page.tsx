import type { Metadata } from "next";
import { Container } from "lucide-react";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { dockerSheet } from "@/lib/cheatsheets/docker";

export const metadata: Metadata = {
  title: "Docker & Containers | DSA Coach",
  description: dockerSheet.subtitle,
};

export default function DockerCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={dockerSheet}
      accent="emerald"
      icon={Container}
      eyebrow="Cheat sheet · Multi-Stage Builds, BuildKit & Runtime Hardening"
      placeholder="Search Docker… (e.g. distroless, BuildKit secret, cap-drop, SIGTERM, 137)"
      related={{ href: "/cheatsheets/kubernetes", label: "Kubernetes Basics" }}
      singleColumn
    />
  );
}
