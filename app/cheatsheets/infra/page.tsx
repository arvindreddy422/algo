import type { Metadata } from "next";
import { Server } from "lucide-react";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { infraSheet } from "@/lib/cheatsheets/infra";

export const metadata: Metadata = {
  title: "Infra & Production Craft Cheat Sheet | DSA Coach",
  description: infraSheet.subtitle,
};

export default function InfraCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={infraSheet}
      accent="sky"
      icon={Server}
      eyebrow="Cheat sheet · Containers, K8s & Production"
      placeholder="Search topics… (e.g. distroless, GOMEMLIMIT, readinessProbe, OTel, Idempotency-Key)"
      related={{ href: "/cheatsheets/system-design", label: "System design (HLD)" }}
    />
  );
}
