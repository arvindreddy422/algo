import type { LearnLesson } from "./types";

export const githubActionsLesson: LearnLesson = {
  slug: "github-actions",
  eyebrow: "Delivery Pipelines · Learning Guide",
  title: "GitHub Actions Deep Dive",
  subtitle:
    "How to turn CI workflows from 'runs pytest or go test' into repeatable, fast, and auditable delivery pipelines—covering triggers, reusable workflows, caching, keyless AWS OIDC, security gates, and common attack vectors.",
  accent: "indigo",
  readTime: "14 min read",
  objectives: [
    "Control execution cleanly with `on` triggers, PR-only `concurrency` cancellation, least-privilege `permissions`, and `needs` outputs.",
    "Centralize Go & Python standards in `workflow_call` reusable workflows and composite actions without repo copy-paste drift.",
    "Cut PR latency with `setup-go`, Python `uv`/`pip`, and Docker BuildKit `type=gha` layer caches.",
    "Replace static AWS keys with **OIDC** (`token.actions.githubusercontent.com`), scoping IAM `sub` to exact repo + branch/environment.",
    "Enforce PR security gates (Gitleaks, `govulncheck`, `pip-audit`/OSV, Trivy), 40-char commit-SHA pinning, and Environment reviewers.",
  ],
  heroImage: {
    src: "/images/infra/github-actions-oidc-pipeline.jpg",
    alt: "GitHub Actions Auditable CI/CD and AWS OIDC Pipeline",
    caption: "End-to-end pipeline: triggers & concurrency guards -> reusable `workflow_call` + security gates -> keyless AWS OIDC -> protected environments.",
  },
  prev: { href: "/git", label: "Prev: Git & Version Control" },
  next: { href: "/kubernetes", label: "Next: Kubernetes (Practical Backend Basics)" },
  relatedLinks: [{ href: "/interview/github-actions", label: "GitHub Actions Interview Bank (60 Q&A)" }],
  sections: [
    {
      id: "core-mechanics",
      title: "Core Mechanics: Workflows, Jobs, Steps & Contexts",
      summary: "How GitHub Actions schedules runners, isolates tokens, cancels stale PR work, and passes state across a job DAG.",
      blocks: [
        {
          type: "p",
          text: "Most teams start with a single CI file that checks out the repo and runs `pytest` or `go test ./...`. That works for a prototype, but breaks down once you deploy from CI: stale PR pushes waste runner minutes, default tokens may carry overly broad write scopes, and deploy jobs have no clean way to wait on tests or pass immutable image digests downstream.",
        },
        {
          type: "p",
          text: "Think of a workflow as a **directed acyclic graph (DAG) of isolated VMs**. Each **job** spins up a fresh runner (with no shared filesystem unless you upload/download artifacts), runs ordered **steps**, and reads runtime data from **contexts** (`github`, `needs`, `inputs`, `vars`, `secrets`).",
        },
        {
          type: "h",
          text: "1. Triggers (on): Separating untrusted validation from trusted delivery",
        },
        {
          type: "ul",
          items: [
            "**`pull_request`**: Fires when a PR opens or receives new commits. Crucially, for PRs from forks, GitHub provides a read-only `GITHUB_TOKEN` and **withholds repository secrets**, making it safe for running tests on external contributions.",
            "**`push` (to `main`)**: Fires after code passes review and merges. This is where you build release images, generate SBOMs, and deploy to staging.",
            "**`workflow_dispatch`**: Gives engineers a manual button in the GitHub UI (with typed `inputs` like `choice` or `boolean`) for controlled promotions, rollbacks, or emergency re-runs.",
          ],
        },
        {
          type: "h",
          text: "2. Concurrency: Cancel stale PR runs, never cancel deploys",
        },
        {
          type: "p",
          text: "When a developer pushes three commits to a PR in two minutes, running all three CI suites in parallel wastes compute and can cause race conditions on shared caches. A **`concurrency` group** queues or cancels older runs sharing the same key—but you must only enable `cancel-in-progress` on pull requests, never on `main` deploys, otherwise merging two PRs quickly would abort an active rollout mid-flight.",
        },
        {
          type: "h",
          text: "3. Least-privilege permissions & needs job graphs",
        },
        {
          type: "p",
          text: "Always lock down the workflow root to `permissions: contents: read`, then grant elevated scopes (such as `packages: write` or `id-token: write`) strictly on the single job that needs them. Connect jobs with `needs:` so build and deploy stages only execute if lint and tests succeed, passing immutable outputs (such as an image digest) via `$GITHUB_OUTPUT`.",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · .github/workflows/ci.yml",
          caption: "A complete core workflow demonstrating triggers, PR-scoped concurrency cancellation, least-privilege permissions, and a `needs` DAG.",
          code: `name: Service Pipeline

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
  workflow_dispatch:
    inputs:
      target_env:
        description: "Deployment environment"
        type: choice
        options: [staging, production]
        default: staging

permissions:
  contents: read          # Default read-only token for all jobs

concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - run: go test -race -count=1 ./...

  build:
    needs: [test]
    if: github.event_name == 'push' || github.event_name == 'workflow_dispatch'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write     # Elevated ONLY for image push
    outputs:
      image_digest: \${{ steps.push.outputs.digest }}
    steps:
      - id: push
        run: echo "digest=sha256:9f86d081..." >> "$GITHUB_OUTPUT"

  deploy-staging:
    needs: [build]
    environment: staging
    runs-on: ubuntu-latest
    permissions:
      id-token: write     # Elevated ONLY for AWS OIDC federation
      contents: read
    steps:
      - run: echo "Deploying immutable digest \${{ needs.build.outputs.image_digest }}"`,
        },
      ],
    },
    {
      id: "reusable-workflows",
      title: "Reusable Workflows & Composite Actions",
      summary: "Eliminating copy-paste CI drift across Go and Python repositories using workflow_call and composite actions.",
      blocks: [
        {
          type: "p",
          text: "Once an organization has five Go services and four Python services, copying `.github/workflows/ci.yml` into every repo guarantees drift: one repo forgets `-race`, another skips `ruff`, and updating a Trivy version requires nine pull requests.",
        },
        {
          type: "p",
          text: "GitHub Actions solves this at two levels: **Reusable Workflows** (`on: workflow_call`) share entire job graphs across repositories, while **Composite Actions** (`using: \"composite\"`) package repeated multi-step sequences inside a job.",
        },
        {
          type: "table",
          caption: "When to choose a Reusable Workflow vs. a Composite Action",
          headers: ["Dimension", "Reusable Workflow (`workflow_call`)", "Composite Action (`using: composite`)"],
          rows: [
            ["Granularity", "Shares **one or more complete jobs** (with `needs`, `runs-on`, `outputs`)", "Shares **a bundle of steps** inside an existing caller job"],
            ["Environments & Secrets", "Can declare `environment:` protection gates and `secrets:` inputs", "Runs inside caller job; inherits caller's runner and token"],
            ["Best used for", "Standard org-wide CI/CD pipeline (test -> scan -> deploy)", "Repeated setup/lint macros (e.g., install Go + `golangci-lint` + `govulncheck`)"],
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · platform-ci/.github/workflows/service-ci.yml",
          caption: "Central reusable workflow supporting both Go and Python services with typed inputs and outputs.",
          code: `name: Standard Service CI

on:
  workflow_call:
    inputs:
      language:
        required: true
        type: string       # "go" or "python"
      working_dir:
        required: false
        type: string
        default: "."
    outputs:
      tested_sha:
        description: "Commit SHA verified by standard lint and test gates"
        value: \${{ jobs.verify.outputs.sha }}

permissions:
  contents: read

jobs:
  verify:
    runs-on: ubuntu-latest
    outputs:
      sha: \${{ steps.meta.outputs.sha }}
    defaults:
      run:
        working-directory: \${{ inputs.working_dir }}
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

      - if: inputs.language == 'go'
        uses: ./.github/actions/go-setup-and-lint

      - if: inputs.language == 'go'
        run: go test -race -count=1 ./...

      - if: inputs.language == 'python'
        uses: astral-sh/setup-uv@6b9c6063d3f751c39a9a7d4a5d29225f89738700 # v5
        with:
          enable-cache: true

      - if: inputs.language == 'python'
        run: |
          uv sync --frozen
          uv run ruff check .
          uv run pytest -q

      - id: meta
        run: echo "sha=\${{ github.sha }}" >> "$GITHUB_OUTPUT"`,
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · .github/actions/go-setup-and-lint/action.yml",
          caption: "Composite action encapsulating Go toolchain setup, module caching, and linting. Remember: every `run:` step in a composite action requires an explicit `shell:` key.",
          code: `name: "Go Setup & Lint"
description: "Set up pinned Go version from go.mod and run golangci-lint"
inputs:
  go-version-file:
    default: "go.mod"
    required: false

runs:
  using: "composite"
  steps:
    - uses: actions/setup-go@0aaccfd150d50cca2858f88f36f2d0a34f28b93b # v5.4.0
      with:
        go-version-file: \${{ inputs.go-version-file }}
        cache: true

    - uses: golangci/golangci-lint-action@1481404843c368bc19ca9406f87d6e0fc97bdcfd # v6.5.2
      with:
        version: v1.64

    - shell: bash
      run: go vet ./...`,
        },
        {
          type: "callout",
          tone: "tip",
          title: "Calling reusable workflows cleanly",
          text: "Caller repositories only need ~12 lines of YAML pointing to `uses: my-org/platform-ci/.github/workflows/service-ci.yml@<commit-sha>`. Avoid `secrets: inherit` when calling workflows outside your trusted org boundary—pass only the specific secrets each workflow needs.",
        },
      ],
    },
    {
      id: "caching",
      title: "Caching for Latency & Cost",
      summary: "Keeping PR checks fast by caching Go modules/build artifacts, Python uv/pip environments, and Docker BuildKit layers.",
      blocks: [
        {
          type: "p",
          text: "Every GitHub-hosted runner starts from a clean disk image. Without caching, a PR check re-downloads hundreds of megabytes of Go modules or Python wheels and recompiles unmodified Docker base layers on every single commit. Smart caching turns a 6-minute check into a 45-second check.",
        },
        {
          type: "h",
          text: "How GitHub Actions cache scoping works",
        },
        {
          type: "p",
          text: "Caches are immutable once written for a key and are **branch-scoped**: a PR branch can read caches created on `main` (or its own branch), but **cannot read caches from another PR branch**. That means your `main` branch acts as the shared cache warmer for every developer's pull request.",
        },
        {
          type: "ul",
          items: [
            "**Go (`actions/setup-go` or `actions/cache`)**: `setup-go` with `cache: true` automatically caches both `GOMODCACHE` (`~/go/pkg/mod`) and the compiler cache (`~/.cache/go-build`), keyed on `go.sum`.",
            "**Python (`uv` / `pip` / venv)**: `astral-sh/setup-uv` caches resolved wheels by `uv.lock` hash and prunes unused entries; for `pip`, `actions/setup-python` supports `cache: 'pip'` keyed on `requirements*.txt`.",
            "**Docker layer caching (`type=gha`)**: Configure `docker/setup-buildx-action` and pass `cache-from: type=gha` and `cache-to: type=gha,mode=max` to `docker/build-push-action`. `mode=max` ensures intermediate multi-stage builder layers (not just the final runtime stage) are cached.",
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · Language & Docker BuildKit Caching",
          caption: "Standard caching patterns for Go, Python (`uv`), and Docker BuildKit layers.",
          code: `# 1. Go module + compiler build cache
- uses: actions/setup-go@0aaccfd150d50cca2858f88f36f2d0a34f28b93b # v5.4.0
  with:
    go-version-file: go.mod
    cache: true

# 2. Python uv cache (orders of magnitude faster than cold pip)
- uses: astral-sh/setup-uv@6b9c6063d3f751c39a9a7d4a5d29225f89738700 # v5
  with:
    enable-cache: true
    cache-dependency-glob: "uv.lock"
    prune-cache: true

# 3. Docker BuildKit GHA layer cache
- uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 # v3.10.0
- uses: docker/build-push-action@471d1dc4e07e5cdedd4c2171150001c434f0b7a4 # v6.15.0
  with:
    context: .
    load: true
    tags: orders-api:\${{ github.sha }}
    cache-from: type=gha
    cache-to: type=gha,mode=max`,
        },
        {
          type: "callout",
          tone: "trap",
          title: "Watch the 10 GB repository cache cap",
          text: "GitHub enforces a 10 GB total cache limit per repository and evicts the least-recently-used entries automatically. If heavy Docker `mode=max` caches thrash your 10 GB budget on every PR, write `cache-to: type=gha,mode=max` only on `main` pushes and keep PRs read-only (`cache-from: type=gha`).",
        },
      ],
    },
    {
      id: "oidc-aws",
      title: "OIDC Authentication to AWS (No Static Keys)",
      summary: "Replacing long-lived IAM user keys with short-lived, cryptographically scoped JWTs exchanged via AWS STS.",
      blocks: [
        {
          type: "p",
          text: "Storing `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` inside GitHub Secrets creates standing risk: static keys never expire on their own, are painful to rotate across dozens of repos, and cannot distinguish whether a deployment came from `main` or a rogue workflow edit on a feature branch.",
        },
        {
          type: "p",
          text: "With **OpenID Connect (OIDC)**, GitHub acts as an identity provider (`https://token.actions.githubusercontent.com`). When a job with `permissions: id-token: write` runs, GitHub mints a short-lived signed JWT containing claims about **exactly who is running**: the organization, repository, branch (`ref`), and GitHub `environment`. AWS STS verifies that JWT against your IAM Trust Policy and issues temporary credentials valid only for that job.",
        },
        {
          type: "ol",
          items: [
            "**Register GitHub's OIDC provider in AWS IAM**: Add Identity Provider URL `https://token.actions.githubusercontent.com` with audience `sts.amazonaws.com`.",
            "**Create an IAM Role with a tight Trust Policy**: Require `token.actions.githubusercontent.com:aud == sts.amazonaws.com` AND restrict `token.actions.githubusercontent.com:sub` to your exact repo, branch, or GitHub Environment.",
            "**Grant `id-token: write` on the deploy job only**: Keep `id-token: write` off test/lint jobs so untrusted test runners cannot even request an OIDC token.",
            "**Exchange the token with `aws-actions/configure-aws-credentials`**: The action calls `sts:AssumeRoleWithWebIdentity` and exports temporary `AWS_*` credentials into the job environment.",
          ],
        },
        {
          type: "code",
          lang: "json",
          label: "JSON · AWS IAM Role Trust Policy",
          caption: "Restrict `aud` to `sts.amazonaws.com` and scope `sub` strictly to the `staging` environment of `my-org/orders-api`.",
          code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:my-org/orders-api:environment:staging"
        }
      }
    }
  ]
}`,
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · OIDC Deploy Job",
          caption: "When `environment: staging` is declared on the job, GitHub sets the OIDC `sub` claim to `repo:my-org/orders-api:environment:staging`.",
          code: `deploy-staging:
  needs: [build-and-scan]
  runs-on: ubuntu-latest
  environment: staging
  permissions:
    id-token: write       # Required so runner can request OIDC JWT
    contents: read
  steps:
    - uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d28d111c5fe6722 # v4.1.0
      with:
        role-to-assume: \${{ vars.AWS_STAGING_DEPLOY_ROLE_ARN }}
        aws-region: us-east-1

    - name: Confirm assumed role identity
      run: aws sts get-caller-identity`,
        },
      ],
    },
    {
      id: "security-gates",
      title: "PR Security Gates, Pinning & Protected Environments",
      summary: "Stopping leaked secrets, vulnerable dependencies, unpinned supply-chain actions, and unreviewed production deploys.",
      blocks: [
        {
          type: "p",
          text: "An auditable delivery pipeline verifies both **your code** and **your pipeline dependencies** before anything reaches staging or production.",
        },
        {
          type: "table",
          caption: "Essential PR Security Gates",
          headers: ["Security Layer", "Tooling", "What It Prevents"],
          rows: [
            ["Secret scanning on diffs", "**Gitleaks** (`fetch-depth: 0`)", "API keys, private PEMs, or DB passwords committed in PR history"],
            ["Go dependency vulnerabilities", "**`govulncheck ./...`**", "Shipping reachable CVEs in Go modules (analyzes call graph for low noise)"],
            ["Python / multi-ecosystem CVEs", "**`pip-audit`** / **OSV-Scanner**", "Known vulnerable packages in `uv.lock`, `requirements.txt`, or `go.mod`"],
            ["Container image scanning", "**Trivy** (`severity: CRITICAL,HIGH`)", "OS package CVEs (OpenSSL, glibc, curl) and app-layer CVEs inside the image"],
            ["Third-party action integrity", "**40-char commit SHA pinning**", "Upstream maintainer compromise or malicious force-push on mutable tags like `@v4`"],
          ],
        },
        {
          type: "h",
          text: "Why pinning commit SHAs matters",
        },
        {
          type: "p",
          text: "When you write `uses: third-party/action@v2`, GitHub resolves the mutable Git tag `v2` at runtime. If that third-party repository is compromised and the attacker moves the `v2` tag to a malicious commit, your workflow immediately runs their code with access to your job's environment. Pinning to the full 40-character commit SHA (`uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2`) makes execution immutable, and **Dependabot** (`package-ecosystem: github-actions`) can open automated PRs when new SHAs release.",
        },
        {
          type: "h",
          text: "Environment protection rules & required reviewers",
        },
        {
          type: "p",
          text: "Define `staging` and `production` under **Repository Settings -> Environments**. On `production`, require **Required reviewers** (human approval before the job starts), restrict deployment branches to `main` only, and scope production AWS role ARNs or secrets to that Environment. Because the OIDC `sub` claim includes `:environment:production`, AWS IAM enforces the environment boundary cryptographically too.",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · Security Gates + Protected Production Promotion",
          caption: "Secret scanning, dependency audits, Trivy image scanning, and a reviewer-gated production deploy.",
          code: `  security-gates:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
        with:
          fetch-depth: 0        # Full commit history so Gitleaks checks every PR commit

      - uses: gitleaks/gitleaks-action@ff98106e4c7b2bc287b24eaf42907196329070c7 # v2.3.9
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}

      - run: |
          govulncheck ./...
          # Python repos: uv run pip-audit --strict (or osv-scanner scan source -r .)

      - uses: aquasecurity/trivy-action@915b19bbe73b92a6cf82a1bc12b087c9a19a5fe2 # 0.30.0
        with:
          image-ref: orders-api:\${{ github.sha }}
          exit-code: "1"
          ignore-unfixed: true
          severity: "CRITICAL,HIGH"

  deploy-production:
    needs: [deploy-staging]
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    environment:
      name: production          # Pauses until Required Reviewers approve in GitHub UI
      url: https://api.example.com/healthz
    runs-on: ubuntu-latest
    permissions:
      id-token: write
      contents: read
    steps:
      - uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d28d111c5fe6722 # v4.1.0
        with:
          role-to-assume: \${{ vars.AWS_PROD_DEPLOY_ROLE_ARN }}
          aws-region: us-east-1
      - run: echo "Promote verified digest to production"`,
        },
      ],
    },
    {
      id: "pitfalls",
      title: "Common Pitfalls & Quick Verification",
      summary: "Two critical CI security misconfigurations—over-broad OIDC trust policies and forked PR secret exposure—and how to verify you are safe.",
      blocks: [
        {
          type: "callout",
          tone: "trap",
          title: "Pitfall 1: Over-broad OIDC trust policies",
          text: "Writing `\"StringLike\": { \"token.actions.githubusercontent.com:sub\": \"repo:org/*:*\" }` lets **any branch, any workflow, or any repo** in your organization assume production deploy privileges—completely bypassing branch protection and Environment reviewers.",
          items: [
            "**Fix**: Use `StringEquals` scoped to `:environment:production` or `:ref:refs/heads/main`.",
            "**Quick Verification**: Attempt to run the deploy job from a feature branch (e.g., `feat/test-oidc`) or without the protected `environment:` key, and confirm AWS STS rejects `AssumeRoleWithWebIdentity` with `AccessDenied`.",
          ],
        },
        {
          type: "callout",
          tone: "trap",
          title: "Pitfall 2: Forked PR secret exposure (pull_request_target)",
          text: "Unlike `pull_request`, **`pull_request_target`** runs in the context of the base repository—with access to repository secrets and a write-capable `GITHUB_TOKEN`. Checking out untrusted fork code (`ref: ${{ github.event.pull_request.head.sha }}`) inside a `pull_request_target` workflow lets any external contributor exfiltrate all your secrets via a modified test script or `Makefile`.",
          items: [
            "**Fix**: Never run `pull_request_target` with a checkout of PR head code. Keep PR tests on `pull_request`; if you need to label/comment on forked PRs, pass non-sensitive artifacts to a separate `workflow_run` workflow.",
            "**Quick Verification**: Audit every workflow using `pull_request_target` (`grep -rn pull_request_target .github/workflows/`) for any `actions/checkout` `ref:` overrides.",
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · Anti-Pattern vs. Safe Pattern",
          caption: "Spot and eliminate `pull_request_target` + `head.sha` checkouts during workflow code reviews.",
          code: `# VULNERABLE: runs untrusted fork code with base repo secrets!
on: pull_request_target
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683
        with:
          ref: \${{ github.event.pull_request.head.sha }}  # <-- NEVER DO THIS
      - run: pytest

# SAFE: pull_request withholds secrets from forks and uses read-only token
on: pull_request
permissions:
  contents: read`,
        },
      ],
    },
    {
      id: "checkpoint",
      title: "Practice Checkpoint (Hands-On Proof)",
      summary: "Build one end-to-end reusable pipeline that tests, lints, scans with Trivy, and deploys to AWS staging via OIDC.",
      blocks: [
        {
          type: "callout",
          tone: "checkpoint",
          title: "Hands-On Checkpoint: Reusable CI/CD + OIDC Staging Deploy",
          text: "Prove you can wire every piece together cleanly without static AWS keys or copy-paste YAML:",
          items: [
            "Create one reusable workflow (`on: workflow_call`) that accepts `language` (`go` or `python`), runs lint + tests with caching, builds the container image, and gates on a **Trivy** scan (`CRITICAL,HIGH`).",
            "Configure an AWS IAM OIDC provider (`token.actions.githubusercontent.com`) and a `staging` IAM Role scoped strictly to `repo:<org>/<repo>:environment:staging`.",
            "Deploy the scanned image to your protected `staging` GitHub Environment using `id-token: write` + `aws-actions/configure-aws-credentials`.",
            "Verify negative test: trigger the deploy role from a non-`main` branch without the `staging` environment and confirm AWS STS rejects the token.",
          ],
        },
      ],
    },
  ],
};
