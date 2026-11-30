import type { Metadata } from "next";
import { Network } from "lucide-react";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { systemDesignSheet } from "@/lib/cheatsheets/system-design";

export const metadata: Metadata = {
  title: "System Design Cheat Sheet | DSA Coach",
  description: systemDesignSheet.subtitle,
};

export default function SystemDesignCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={systemDesignSheet}
      accent="orange"
      icon={Network}
      eyebrow="Cheat sheet · Distributed systems & HLD"
      placeholder="Search topics… (e.g. CAP, load balancer, Redis, Kafka, URL shortener)"
      related={{ href: "/cheatsheets/lld", label: "LLD cheat sheet" }}
    />
  );
}
