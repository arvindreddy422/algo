import type { CheatSheet } from "@/lib/cheatsheets/types";

export const githubActionsSheet: CheatSheet = {
  slug: "github-actions",
  title: "GitHub Actions Deep Dive",
  subtitle:
    "Turn workflows from 'runs pytest or go test' into repeatable, auditable delivery pipelines: least-privilege triggers, reusable workflows, BuildKit/tool caching, AWS OIDC, PR security gates, and fork/trust-policy audits.",
  guideFile: "github-actions-guide.md",
  sections: [
    {
      id: "core-mechanics",
      title: "01 · Core Mechanics: Triggers, Concurrency, Permissions & Job Graphs",
      intro:
        "Every reliable pipeline starts with **least-privilege `permissions`**, deterministic **`on` triggers**, **`concurrency`** to cancel stale PR runs without killing production deploys, and explicit **`needs` job graphs**.",
      quick: [
        ["Inspect GitHub context payload in a debug step", "echo \"event=$GITHUB_EVENT_NAME ref=$GITHUB_REF sha=$GITHUB_SHA\""],
        ["Cancel stale PR runs, never cancel main deploys", "cancel-in-progress: ${{ github.event_name == 'pull_request' }}"],
        ["Pin workflow-level default to read-only", "permissions: { contents: read }"],
        ["Expose job output to downstream needs jobs", "echo \"image_tag=$TAG\" >> \"$GITHUB_OUTPUT\""],
      ],
      groups: [
        {
          title: "Workflow Skeleton, Triggers & Concurrency",
          snippets: [
            {
              title: "Least-privilege CI/CD workflow with triggers, concurrency & needs graph",
              lang: "yaml",
              tag: "Core",
              desc: "Use `pull_request` for validation, `push` to `main` for staging/prod delivery, and `workflow_dispatch` for manual runs. Lock down top-level `permissions` and escalate only per job.",
              code: `name: Service Delivery

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
  workflow_dispatch:
    inputs:
      deploy_env:
        description: "Target environment"
        type: choice
        options: [staging, production]
        default: staging

permissions:
  contents: read          # Least privilege default for every job

concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - run: go test -race -count=1 ./...

  build-and-scan:
    needs: [test]
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write     # Narrow escalation only for registry push
    outputs:
      image_digest: \${{ steps.build.outputs.digest }}
    steps:
      - id: build
        run: echo "digest=sha256:deadbeef..." >> "$GITHUB_OUTPUT"

  deploy-staging:
    if: github.event_name == 'push' || inputs.deploy_env == 'staging'
    needs: [build-and-scan]
    environment: staging
    permissions:
      id-token: write     # Required for OIDC JWT minting
      contents: read
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploying \${{ needs.build-and-scan.outputs.image_digest }}"`,
              note: "Setting `cancel-in-progress: true` unconditionally on `push` to `main` can abort an active deploy mid-rollout—always scope cancellation to `pull_request`.",
            },
            {
              title: "Contexts & expressions cheat sheet",
              lang: "yaml",
              desc: "Know which context holds event metadata, upstream job outputs, environment secrets, and non-sensitive repo variables.",
              code: `# github context: repository & event metadata
ref_name:   \${{ github.ref_name }}        # e.g. "main" or PR merge ref
sha:        \${{ github.sha }}             # full 40-char commit SHA
actor:      \${{ github.actor }}           # user/bot that triggered run
pr_head:    \${{ github.event.pull_request.head.ref }}

# needs context: pass immutable values (like image digests) across jobs
image_ref:  ghcr.io/org/api@\${{ needs.build-and-scan.outputs.image_digest }}

# secrets vs vars: never put non-secret flags in secrets (breaks visibility in logs)
aws_role:   \${{ vars.AWS_DEPLOY_ROLE_ARN }}
db_dsn:     \${{ secrets.STAGING_DB_DSN }}`,
            },
          ],
          tables: [
            {
              title: "Trigger & Permission Guardrails",
              columns: ["Construct", "Behavior", "Production Rule"],
              rows: [
                ["`pull_request`", "Runs on merge commit of PR with read-only token & no repo secrets for forks", "Default safe trigger for PR tests, lints, and diff scans"],
                ["`push` (`main`)", "Runs on merged code in protected branch", "Trigger image publish, SBOM/signing, and staging deploys"],
                ["`workflow_dispatch`", "Manual trigger with typed `inputs` (choice/boolean/string)", "Use for hotfix rollbacks or controlled environment promotions"],
                ["`permissions`", "Controls `GITHUB_TOKEN` scopes (`contents`, `id-token`, `security-events`, `packages`)", "Always set `contents: read` at workflow root; add write scopes per job only"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "reusable-workflows",
      title: "02 · Reusable Workflows & Composite Actions",
      intro:
        "Centralize CI/CD logic with **`workflow_call`** so Go and Python repositories share identical lint, test, vulnerability, and build standards without copy-paste drift across repos.",
      groups: [
        {
          title: "Centralized Standards (workflow_call + Composite Actions)",
          snippets: [
            {
              title: "Reusable workflow for Go & Python repos (.github/workflows/ci-reusable.yml)",
              lang: "yaml",
              tag: "workflow_call",
              desc: "Define typed `inputs`, `secrets`, and `outputs` under `on.workflow_call`. One shared template enforces test flags, linters, and container scans across every microservice.",
              code: `name: Reusable Service CI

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
      image_name:
        required: true
        type: string
    secrets:
      AWS_ROLE_ARN:
        required: false
    outputs:
      image_tag:
        description: "Built immutable SHA tag"
        value: \${{ jobs.build-scan.outputs.image_tag }}

permissions:
  contents: read

jobs:
  test-and-lint:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: \${{ inputs.working_dir }}
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

      - if: inputs.language == 'go'
        uses: ./.github/actions/setup-go-lint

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

  build-scan:
    needs: [test-and-lint]
    runs-on: ubuntu-latest
    outputs:
      image_tag: \${{ steps.meta.outputs.tag }}
    steps:
      - id: meta
        run: echo "tag=\${{ inputs.image_name }}:\${{ github.sha }}" >> "$GITHUB_OUTPUT"`,
            },
            {
              title: "Caller workflow in a service repository",
              lang: "yaml",
              desc: "Service repos stay 15 lines long and pin the shared platform repo by full commit SHA (or versioned release SHA).",
              code: `name: Orders API CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read
  id-token: write

jobs:
  ci:
    uses: my-org/platform-ci/.github/workflows/ci-reusable.yml@9c2a1b4f7e8d6a3c0b5f1a2d3e4f5a6b7c8d9e0f
    with:
      language: go
      image_name: ghcr.io/my-org/orders-api
    secrets: inherit`,
              note: "Avoid `secrets: inherit` when calling workflows outside your trusted org; prefer passing explicit named secrets (`AWS_ROLE_ARN: ${{ secrets.AWS_ROLE_ARN }}`).",
            },
            {
              title: "Composite action (.github/actions/setup-go-lint/action.yml)",
              lang: "yaml",
              tag: "Composite",
              desc: "Group repeated multi-step setup logic (Go toolchain + `golangci-lint` + `govulncheck`) into a composite action reusable inside any job.",
              code: `name: "Setup Go & Lint"
description: "Install pinned Go toolchain, cache modules, and run golangci-lint"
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
        version: v1.64`,
              warn: "In `using: \"composite\"` actions, every `run:` step MUST specify `shell: bash` explicitly—GitHub Actions rejects `run:` steps in composite actions without a `shell:` key.",
            },
          ],
          tables: [
            {
              title: "Reusable Workflow vs Composite Action",
              columns: ["Feature", "Reusable Workflow (`workflow_call`)", "Composite Action (`using: composite`)"],
              rows: [
                ["Execution level", "Whole **job(s)** with `needs`, `environment`, `secrets`, `permissions`", "Bundle of **steps** inside a caller's job"],
                ["Environment & OIDC", "Supports `environment:` gates and job-level `id-token: write`", "Inherits caller job permissions and runner"],
                ["Nesting depth", "Can call nested reusable workflows (up to 4 levels)", "Cannot declare `jobs:`; best for shared setup/build/lint steps"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "caching",
      title: "03 · Caching (Latency + Runner Cost)",
      intro:
        "Uncached CI jobs waste minutes downloading Go modules, rebuilding Python wheels, and pulling Docker layers on every commit. Cache deterministically by lockfile hash.",
      groups: [
        {
          title: "Go, Python (uv/pip) & Docker Layer Caches",
          snippets: [
            {
              title: "Go module & build cache (setup-go + explicit actions/cache)",
              lang: "yaml",
              desc: "`actions/setup-go` enables caching by default (`cache: true`) covering both `GOMODCACHE` and `GOCACHE`, keyed on `go.sum`.",
              code: `- uses: actions/setup-go@0aaccfd150d50cca2858f88f36f2d0a34f28b93b # v5.4.0
  with:
    go-version-file: go.mod
    cache: true
    cache-dependency-path: "**/go.sum"

# Or explicit actions/cache when you need custom path/key control:
- uses: actions/cache@5a3ec84eff668545956fd18022155c47e93e2684 # v4.2.3
  with:
    path: |
      ~/.cache/go-build
      ~/go/pkg/mod
    key: \${{ runner.os }}-go-\${{ hashFiles('**/go.sum') }}
    restore-keys: |
      \${{ runner.os }}-go-`,
            },
            {
              title: "Python uv & pip/venv caching",
              lang: "yaml",
              desc: "`astral-sh/setup-uv` caches the `uv` cache directory by `uv.lock` and prunes unused entries automatically; for `pip`, use `actions/setup-python` with `cache: 'pip'`.",
              code: `# Option A: uv (fastest — resolves & installs in seconds)
- uses: astral-sh/setup-uv@6b9c6063d3f751c39a9a7d4a5d29225f89738700 # v5
  with:
    enable-cache: true
    cache-dependency-glob: "uv.lock"
    prune-cache: true
- run: uv sync --frozen --dev

# Option B: standard pip / requirements.txt
- uses: actions/setup-python@42375524e23c412d93fb67b49958b491fce71c38 # v5.4.0
  with:
    python-version: "3.12"
    cache: "pip"
    cache-dependency-path: "requirements*.txt"`,
            },
            {
              title: "Docker BuildKit layer caching with GitHub Actions cache",
              lang: "yaml",
              desc: "Use `docker/setup-buildx-action` + `type=gha` cache backend so multi-stage builder layers persist across runs.",
              code: `- uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 # v3.10.0

- uses: docker/build-push-action@471d1dc4e07e5cdedd4c2171150001c434f0b7a4 # v6.15.0
  with:
    context: .
    push: false
    load: true
    tags: app:\${{ github.sha }}
    cache-from: type=gha
    cache-to: type=gha,mode=max`,
              note: "GitHub enforces a **10 GB cache limit per repository** (LRU eviction). Use `mode=max` only on `main` pushes and `cache-from: type=gha` on PRs if your cache churns.",
            },
          ],
          tables: [
            {
              title: "Cache Scoping & Eviction Gotchas",
              columns: ["Rule", "Why It Matters", "Best Practice"],
              rows: [
                ["Branch isolation", "PR branches can read `main`'s cache, **never** another PR's cache", "Keep `main` pushes writing warm caches so all PRs get cache hits"],
                ["`mode=max` vs `mode=min`", "`mode=max` exports intermediate multi-stage builder layers", "Needed for multi-stage Dockerfiles (`builder` stage cache)"],
                ["10 GB repo cap", "Exceeding 10 GB evicts oldest caches rapidly (thrashing)", "Prune `uv` cache and avoid caching huge test fixtures or full images"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "oidc-aws",
      title: "04 · OIDC Authentication to AWS (No Static Keys)",
      intro:
        "Never store long-lived `AWS_ACCESS_KEY_ID` secrets in GitHub. Exchange a short-lived GitHub **OIDC JWT** for temporary AWS STS credentials scoped to your exact repo, branch, or GitHub Environment.",
      quick: [
        ["GitHub OIDC Issuer URL", "https://token.actions.githubusercontent.com"],
        ["Required AWS STS Audience", "sts.amazonaws.com"],
        ["Required GitHub job permission", "permissions: { id-token: write, contents: read }"],
        ["Verify assumed IAM role in CI", "aws sts get-caller-identity"],
      ],
      groups: [
        {
          title: "IAM Provider, Trust Policy & Workflow Config",
          snippets: [
            {
              title: "1. Register GitHub OIDC Provider & IAM Role Trust Policy (AWS IAM)",
              lang: "json",
              tag: "AWS IAM",
              desc: "Register `https://token.actions.githubusercontent.com` in AWS IAM Identity Providers (audience `sts.amazonaws.com`), then attach this trust policy to your deploy role.",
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
              warn: "Never use `\"StringLike\": { \"token.actions.githubusercontent.com:sub\": \"repo:my-org/*:*\" }`. That lets **any branch or PR in any repo** in your org assume production deploy privileges!",
            },
            {
              title: "2. GitHub Actions OIDC deploy job (aws-actions/configure-aws-credentials)",
              lang: "yaml",
              desc: "Grant `id-token: write` on the deploy job only, bind it to a protected `environment`, and exchange the OIDC token for short-lived STS credentials.",
              code: `deploy-staging:
  needs: [build-and-scan]
  runs-on: ubuntu-latest
  environment: staging
  permissions:
    id-token: write       # Allows job to request OIDC JWT from GitHub
    contents: read
  steps:
    - name: Configure AWS Credentials via OIDC
      uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d28d111c5fe6722 # v4.1.0
      with:
        role-to-assume: \${{ vars.AWS_STAGING_DEPLOY_ROLE_ARN }}
        aws-region: us-east-1

    - name: Verify short-lived STS identity
      run: aws sts get-caller-identity

    - name: Deploy ECS / EKS service
      run: aws ecs update-service --cluster staging --service orders-api --force-new-deployment`,
              note: "When `environment: staging` is set on the job, GitHub sets the OIDC `sub` claim to `repo:<org>/<repo>:environment:staging`—matching the exact trust policy above.",
            },
          ],
        },
      ],
    },
    {
      id: "security-gates",
      title: "05 · PR Security Gates, SHA Pinning & Environments",
      intro:
        "Shift security left on every pull request: scan diffs for leaked secrets, audit dependencies & container images for CVEs, pin third-party actions to immutable **commit SHAs**, and enforce **Environment protection rules** before production.",
      groups: [
        {
          title: "PR Security Gates & Action Pinning",
          snippets: [
            {
              title: "Secret, dependency & container image security gates",
              lang: "yaml",
              tag: "Security Gates",
              desc: "Run Gitleaks on PR history (`fetch-depth: 0`), `govulncheck` / `pip-audit` (or `osv-scanner`) on dependencies, and Trivy on built container images before pushing or deploying.",
              code: `security-gates:
  runs-on: ubuntu-latest
  permissions:
    contents: read
    security-events: write
  steps:
    - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      with:
        fetch-depth: 0          # Required so Gitleaks scans full commit range

    - name: Secret scan (Gitleaks)
      uses: gitleaks/gitleaks-action@ff98106e4c7b2bc287b24eaf42907196329070c7 # v2.3.9
      env:
        GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}

    - name: Go vulnerability scan (reachable call-graph CVEs)
      run: |
        go install golang.org/x/vuln/cmd/govulncheck@latest
        govulncheck ./...

    - name: Python dependency audit (pip-audit / OSV)
      run: |
        uv run pip-audit --strict
        # Or cross-ecosystem: osv-scanner scan source -r .

    - name: Trivy container image scan (fail on HIGH/CRITICAL)
      uses: aquasecurity/trivy-action@915b19bbe73b92a6cf82a1bc12b087c9a19a5fe2 # 0.30.0
      with:
        image-ref: orders-api:\${{ github.sha }}
        format: table
        exit-code: "1"
        ignore-unfixed: true
        severity: "CRITICAL,HIGH"`,
            },
            {
              title: "Pin third-party actions by commit SHA + Dependabot auto-updates",
              lang: "yaml",
              desc: "Mutable tags like `@v4` can be force-pushed by a compromised upstream maintainer. Pin to the 40-char commit SHA with a version comment, and let Dependabot bump SHAs weekly.",
              code: `# BAD: mutable tag — compromised tag rewrites your CI runner code
- uses: some-vendor/action@v2

# GOOD: immutable 40-char commit SHA + human-readable comment
- uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

# .github/dependabot.yml — keep SHA-pinned actions up to date automatically
version: 2
updates:
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"`,
            },
            {
              title: "GitHub Environment protection rules (staging -> production)",
              lang: "yaml",
              desc: "Configure Environments in Repo Settings -> Environments: require **Required reviewers** on `production`, restrict deployment branches to `main` only, and scope `PROD_*` secrets exclusively to that Environment.",
              code: `deploy-production:
  needs: [deploy-staging]
  if: github.ref == 'refs/heads/main' && github.event_name == 'push'
  runs-on: ubuntu-latest
  environment:
    name: production         # Pauses workflow until Required Reviewers approve!
    url: https://api.example.com/healthz
  permissions:
    id-token: write
    contents: read
  steps:
    - uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d28d111c5fe6722 # v4.1.0
      with:
        role-to-assume: \${{ vars.AWS_PROD_DEPLOY_ROLE_ARN }}
        aws-region: us-east-1
    - run: echo "Deploying immutable digest to production..."`,
            },
          ],
          tables: [
            {
              title: "PR Security Gates Summary",
              columns: ["Gate", "Tool", "What It Catches"],
              rows: [
                ["Secret scan", "`gitleaks`", "Hardcoded AWS keys, JWT signing secrets, DB passwords in PR commits"],
                ["Dependency scan (Go)", "`govulncheck ./...`", "Only CVEs in **actually reachable** Go functions (low false positives)"],
                ["Dependency scan (Python / Multi)", "`pip-audit` / `osv-scanner`", "Vulnerable packages in `uv.lock` / `requirements.txt` / `go.mod`"],
                ["Image CVE scan", "`trivy image`", "OS package & language CVEs inside the built container layers"],
                ["Action pinning", "40-char commit SHA", "Supply-chain tag hijacking (e.g. compromised `@v1`/`@v4` tag)"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "pitfalls-verification",
      title: "06 · Common Pitfalls & Quick Verification",
      intro:
        "Security misconfigurations in CI/CD rarely break builds—they silently grant attackers cloud roles or leak secrets on forked PRs. Test and audit both explicitly.",
      groups: [
        {
          title: "Two High-Impact CI Vulnerabilities & How to Verify Them",
          snippets: [
            {
              title: "Pitfall 1: Over-broad OIDC trust policies + verification test",
              lang: "bash",
              warn: "Allowing `repo:org/*:*` or `repo:org/app:*` in an AWS IAM trust policy lets **any feature branch** or unapproved workflow assume your deploy role and push to production.",
              desc: "Scope IAM `sub` to `:environment:production` or `:ref:refs/heads/main`, then prove STS rejects unauthorized runs.",
              code: `# Quick Verification:
# 1. Open a test workflow on a feature branch (e.g. feat/oidc-test) WITHOUT environment: production.
# 2. Run aws-actions/configure-aws-credentials targeting the prod role.
# 3. Confirm AWS STS rejects the token:
#    Error: Not authorized to perform sts:AssumeRoleWithWebIdentity (AccessDenied)

# Also inspect existing IAM role trust policies via AWS CLI:
aws iam get-role --role-name github-deploy-prod \\
  --query 'Role.AssumeRolePolicyDocument.Statement[].Condition'`,
            },
            {
              title: "Pitfall 2: Forked PR secret exposure (pull_request_target)",
              lang: "yaml",
              warn: "**Never** combine `on: pull_request_target` with checking out untrusted fork code (`ref: ${{ github.event.pull_request.head.sha }}`). `pull_request_target` runs with your base repo's **secrets and write `GITHUB_TOKEN`**!",
              desc: "Audit every workflow using `pull_request_target` for `actions/checkout` `ref` overrides or running scripts from the PR head.",
              code: `# VULNERABLE — DO NOT DO THIS:
on: pull_request_target
jobs:
  pr-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683
        with:
          ref: \${{ github.event.pull_request.head.sha }}  # <-- Attacker fork code runs with secrets!
      - run: pytest                                       # <-- Executes malicious conftest.py / setup.py!

# Quick Audit Command across your repos:
# grep -rn "pull_request_target" .github/workflows/
# Verify NO matching workflow overrides actions/checkout 'ref:' or executes PR head code.`,
              note: "If you need privileged PR comments for forks, split into two workflows: `pull_request` runs untrusted tests and uploads an artifact, and `workflow_run` reads only the artifact without checking out PR code.",
            },
          ],
          tables: [
            {
              title: "Dangerous vs Safe GitHub Actions Patterns",
              columns: ["Pattern", "Risk", "Safe Replacement"],
              rows: [
                ["`pull_request_target` + `checkout` PR `head.sha`", "Arbitrary code execution with secrets + repo write token", "Use `pull_request` for code execution; use `workflow_run` for labeling/commenting"],
                ["Script injection `${{ github.event.issue.title }}` inside `run:`", "Shell injection from crafted PR/issue title", "Bind untrusted strings to `env: TITLE: ${{ ... }}` and quote `\"$TITLE\"` in bash"],
                ["`sub: \"repo:org/*:*\"` in AWS IAM", "Any branch/workflow in any org repo assumes prod role", "Exact `StringEquals` match on `repo:org/app:environment:production`"],
                ["`uses: third-party/action@v3`", "Upstream force-push tag hijack", "Pin 40-char commit SHA (`@<sha> # v3.x.y`)"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "practice-checkpoint",
      title: "07 · Practice Checkpoint (Hands-On Proof)",
      intro:
        "Prove mastery by building one end-to-end **reusable workflow** that validates Go or Python code, scans the built container image with Trivy, and deploys via **OIDC** into a protected **`staging`** GitHub Environment.",
      groups: [
        {
          title: "Checkpoint Blueprint & Verification Checklist",
          snippets: [
            {
              title: "Complete reusable CI/CD pipeline (tests + lint + Trivy + AWS OIDC staging)",
              lang: "yaml",
              tag: "Checkpoint",
              desc: "Drop this in `.github/workflows/reusable-delivery.yml` and call it from your Go or Python service repo with a protected `staging` environment configured.",
              code: `name: Reusable Test, Scan & OIDC Deploy

on:
  workflow_call:
    inputs:
      lang: { type: string, required: true }        # "go" | "python"
      ecr_repo: { type: string, required: true }
      ecs_cluster: { type: string, required: true }
      ecs_service: { type: string, required: true }
    vars:
      AWS_REGION: { required: false }
      AWS_STAGING_ROLE: { required: true }

permissions:
  contents: read

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - if: inputs.lang == 'go'
        uses: actions/setup-go@0aaccfd150d50cca2858f88f36f2d0a34f28b93b # v5.4.0
        with: { go-version-file: go.mod, cache: true }
      - if: inputs.lang == 'go'
        run: go vet ./... && go test -race -count=1 ./...
      - if: inputs.lang == 'python'
        uses: astral-sh/setup-uv@6b9c6063d3f751c39a9a7d4a5d29225f89738700 # v5
        with: { enable-cache: true }
      - if: inputs.lang == 'python'
        run: uv sync --frozen && uv run ruff check . && uv run pytest -q

  build-trivy-push:
    needs: [verify]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
    outputs:
      image_uri: \${{ steps.tag.outputs.uri }}
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d28d111c5fe6722 # v4.1.0
        with:
          role-to-assume: \${{ vars.AWS_STAGING_ROLE }}
          aws-region: \${{ vars.AWS_REGION || 'us-east-1' }}
      - uses: aws-actions/amazon-ecr-login@062b18b96a7aff071d4dc91bc00c4c1a7945b076 # v2.0.1
        id: ecr
      - uses: docker/setup-buildx-action@b5ca514318bd6ebac0fb2aedd5d36ec1b5c232a2 # v3.10.0
      - uses: docker/build-push-action@471d1dc4e07e5cdedd4c2171150001c434f0b7a4 # v6.15.0
        with:
          context: .
          load: true
          tags: local-scan:\${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
      - uses: aquasecurity/trivy-action@915b19bbe73b92a6cf82a1bc12b087c9a19a5fe2 # 0.30.0
        with:
          image-ref: local-scan:\${{ github.sha }}
          exit-code: "1"
          ignore-unfixed: true
          severity: "CRITICAL,HIGH"
      - id: tag
        run: |
          URI="\${{ steps.ecr.outputs.registry }}/\${{ inputs.ecr_repo }}:\${{ github.sha }}"
          docker tag "local-scan:\${{ github.sha }}" "$URI"
          docker push "$URI"
          echo "uri=$URI" >> "$GITHUB_OUTPUT"

  deploy-staging:
    needs: [build-trivy-push]
    environment: staging
    runs-on: ubuntu-latest
    permissions:
      id-token: write
      contents: read
    steps:
      - uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d28d111c5fe6722 # v4.1.0
        with:
          role-to-assume: \${{ vars.AWS_STAGING_ROLE }}
          aws-region: \${{ vars.AWS_REGION || 'us-east-1' }}
      - run: |
          echo "Deploying \${{ needs.build-trivy-push.outputs.image_uri }}"
          aws ecs update-service --cluster "\${{ inputs.ecs_cluster }}" --service "\${{ inputs.ecs_service }}" --force-new-deployment`,
              note: "Proof checks: (1) PR run executes `verify` only and cancels stale runs on new push; (2) `main` merge scans image via Trivy before ECR push; (3) OIDC role assumption fails if triggered from a non-`main` branch or unapproved environment.",
            },
          ],
        },
      ],
    },
  ],
};
