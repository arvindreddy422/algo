import type { LearnLesson } from "./types";

export const githubActionsLesson: LearnLesson = {
  slug: "github-actions",
  eyebrow: "CI/CD & Supply-Chain Security · Crispy Study Guide",
  title: "GitHub Actions (Workflows, Caching, OIDC & PR Security Gates)",
  subtitle:
    "Build fast, deterministic, zero-static-secret CI/CD pipelines: concurrency cancellation, Go/Docker Buildx caching, reusable workflows, AWS/GCP OIDC federation, SHA-pinned actions, and Trivy/SARIF gates.",
  accent: "amber",
  readTime: "12 min read",
  objectives: [
    "Structure **triggers, `concurrency` cancellation, matrix jobs, and `paths` filters** cleanly.",
    "Accelerate builds with **`actions/setup-go` + Docker Buildx GHA cache** without hitting the 10 GB repo cache cap.",
    "Eliminate static cloud keys using **GitHub OIDC -> AWS/GCP short-lived tokens** (`id-token: write`).",
    "Prevent supply-chain exploits: **least-privilege `permissions`**, **40-char SHA pinning**, **Protected Environments**, and avoiding the **`pull_request_target`** trap.",
  ],
  heroImage: {
    src: "/images/infra/github-actions-oidc-pipeline.jpg",
    alt: "GitHub Actions OIDC CI/CD Pipeline and Security Gates",
    caption: "PR CI (`go test -race`, `golangci-lint`, Trivy) -> OIDC short-lived cloud auth -> Protected Environment Deploy.",
  },
  prev: { href: "/git", label: "Prev: Git & Version Control" },
  next: { href: "/kubernetes", label: "Next: Kubernetes" },
  relatedLinks: [
    { href: "/interview/github-actions", label: "GitHub Actions Interview Bank" },
    { href: "/cloud-security", label: "Cloud Security & IAM" },
  ],
  sections: [
    {
      id: "core-mechanics",
      title: "01 · Triggers, Concurrency, Permissions & Caching",
      summary: "Cancel stale PR runs automatically, enforce least-privilege GITHUB_TOKEN, and cache Go/Docker layers.",
      blocks: [
        {
          type: "code",
          lang: "yaml",
          label: "YAML · Production Go CI + Docker Buildx + OIDC Deploy",
          caption: "Minimal permissions at root, stale PR cancellation, `-race` tests, Trivy scan, and OIDC deploy.",
          code: `name: ci-cd
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - uses: actions/setup-go@0aaccfd150d50cca2581f71a89eccf3a4f9afce2 # v5.4.0
        with: { go-version-file: go.mod }
      - run: go vet ./... && go test -race -count=1 ./...

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    environment: production
    permissions:
      contents: read
      id-token: write # Required ONLY for OIDC JWT minting
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683
      - uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c196c26e071d42e0343502
        with:
          role-to-assume: arn:aws:iam::123456789012:role/gh-actions-deploy
          aws-region: ap-south-1
      - uses: docker/setup-buildx-action@v3
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: 123456789012.dkr.ecr.ap-south-1.amazonaws.com/api:\${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max`,
        },
        {
          type: "ul",
          items: [
            "**Cache limit:** GitHub enforces a **10 GB** cache cap per repo (LRU eviction). Keep `cache-to: type=gha,mode=max` scoped cleanly and clear stale caches on PR close.",
            "**Reusable workflows (`workflow_call`):** Share one standard Go test/lint/build pipeline across microservices (`secrets: inherit` only within trusted org repos).",
          ],
        },
      ],
    },
    {
      id: "oidc-security",
      title: "02 · OIDC Federation & Supply-Chain Security Traps",
      summary: "Zero static AWS/GCP keys, strict `sub` trust claims, SHA pinning, and `pull_request_target` safety.",
      blocks: [
        {
          type: "callout",
          tone: "trap",
          title: "Pitfall 1: Over-Broad OIDC Trust Policy",
          text: "Never trust `\"repo:org/*:*\"` in AWS IAM—any branch or PR in any org repo could assume your prod role! Lock `StringEquals` on `token.actions.githubusercontent.com:sub` to **`repo:org/app:environment:production`** (or `ref:refs/heads/main`) + `aud: sts.amazonaws.com`.",
        },
        {
          type: "callout",
          tone: "trap",
          title: "Pitfall 2: Forked PR Secret Leak (`pull_request_target`)",
          text: "`pull_request_target` runs in the base repo's privileged context WITH secrets! If you check out the fork's PR head (`ref: ${{ github.event.pull_request.head.sha }}`) and run `go test` / `npm test`, malicious fork code steals your secrets. Keep untrusted PRs on `pull_request` (zero secrets, read-only token).",
        },
        {
          type: "table",
          caption: "CI/CD Hardening Checklist",
          headers: ["Control", "Why It Matters"],
          rows: [
            ["Root `permissions: contents: read`", "Prevents compromised step from writing releases or minting OIDC tokens"],
            ["40-char Commit SHA pinning", "Blocks mutable tag hijacks (like `v4` compromised upstream)"],
            ["Protected Environments + Reviewers", "Gates prod deploy even if a workflow YAML is triggered"],
            ["Trivy / `govulncheck` + SARIF", "Fails builds on `CRITICAL/HIGH` CVEs before registry push"],
          ],
        },
      ],
    },
  ],
};
