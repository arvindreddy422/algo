import type { Metadata } from "next";
import { Workflow } from "lucide-react";
import { CheatSheetPage } from "@/components/cheatsheet/CheatSheetPage";
import { githubActionsSheet } from "@/lib/cheatsheets/github-actions";

export const metadata: Metadata = {
  title: "GitHub Actions Deep Dive | DSA Coach",
  description: githubActionsSheet.subtitle,
};

export default function GitHubActionsCheatSheetPage() {
  return (
    <CheatSheetPage
      sheet={githubActionsSheet}
      accent="indigo"
      icon={Workflow}
      eyebrow="Cheat sheet · CI/CD, OIDC & Supply-Chain Security"
      placeholder="Search GitHub Actions… (e.g. workflow_call, OIDC, concurrency, Trivy, pull_request_target)"
      related={{ href: "/cheatsheets/docker", label: "Docker & Containers" }}
      singleColumn
    />
  );
}
