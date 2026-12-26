import type { LearnLesson } from "./types";

export const cloudSecurityLesson: LearnLesson = {
  slug: "cloud-security",
  eyebrow: "Cloud Security, IAM & IaC · Learning Guide",
  title: "Cloud Security, IAM, Workload Identity, Terraform & STRIDE",
  subtitle:
    "Separate yourself from ordinary backend/DevOps candidates by mastering AWS/GCP IAM evaluation, IRSA/Pod Identity, Cilium/Calico default-deny networking, Terraform state locking, and 5 live cloud-security incident scenarios.",
  accent: "indigo",
  readTime: "16 min read",
  objectives: [
    "Trace AWS/GCP IAM evaluation order (**Explicit Deny -> SCP/Permissions Boundary -> Identity/Resource Allow**) and replace static keys with Roles & JIT access.",
    "Eliminate Kubernetes static cloud keys via **IRSA / EKS Pod Identity**, enforce **Pod Security Standards (`restricted`)**, and isolate Pods with **Cilium/Calico default-deny `NetworkPolicy`**.",
    "Manage **Terraform remote state with locking** and gate IaC/containers in CI with OIDC, Trivy, and OPA/Kyverno.",
    "Walk cleanly through **5 Cloud Security Scenarios** and a **5-minute STRIDE threat model** in Round 4 interviews.",
  ],
  prev: { href: "/kubernetes", label: "Prev: Kubernetes Basics & Internals" },
  next: { href: "/projects-blueprint", label: "Next: Flagship Go + K8s Projects" },
  relatedLinks: [
    { href: "/go-k8s-roadmap", label: "Go + K8s 6-Month Roadmap" },
    { href: "/github-actions", label: "GitHub Actions & OIDC" },
  ],
  sections: [
    {
      id: "iam-shared-responsibility",
      title: "Shared Responsibility & IAM Policy Evaluation",
      summary: "Why explicit deny always wins, how Permission Boundaries cap blast radius, and CloudTrail auditing.",
      blocks: [
        {
          type: "p",
          text: "Under the **Shared Responsibility Model**, AWS/GCP secures security **of** the cloud (hypervisor, physical data centers, managed etcd hardware), while **you** secure security **in** the cloud (IAM policies, Pod configurations, TLS/mTLS, container CVEs, bucket public-access blocks, and VPC/NetworkPolicy rules).",
        },
        {
          type: "table",
          caption: "AWS IAM Policy Evaluation Order (Know This Cold)",
          headers: ["Step", "Rule", "Interview Significance"],
          rows: [
            ["**1. Explicit Deny**", "Any `Effect: Deny` in ANY attached policy (SCP, Boundary, Resource, Identity)", "**Always wins** — cannot be overridden by any Allow"],
            ["**2. Org SCP**", "AWS Organizations Service Control Policy ceiling", "Org-wide guardrails (e.g. deny `s3:PutBucketPublicAccessBlock` removal or unapproved regions)"],
            ["**3. Permissions Boundary**", "Max permissions cap attached to a Role/User", "Lets developers create IAM roles safely without escalating above the boundary (no `iam:*` self-escape!)"],
            ["**4. Identity / Resource Allow**", "IAM Role policy or S3/KMS resource policy", "Implicit deny by default unless explicitly Allowed"],
            ["**5. Audit & JIT Access**", "CloudTrail / GCP Audit Logs + short-lived STS sessions", "Never create static `AWS_ACCESS_KEY_ID`; use SSO/IAM Roles with 1h–4h session durations"],
          ],
        },
      ],
    },
    {
      id: "k8s-identity-hardening",
      title: "Workload Identity (IRSA / Pod Identity), PSS & Cilium/Calico",
      summary: "Zero static cloud keys in Pods, Pod Security Standards (`restricted`), and default-deny eBPF/CNI policies.",
      blocks: [
        {
          type: "ul",
          items: [
            "**Workload Identity (IRSA / EKS Pod Identity / GKE Workload Identity)**: Instead of storing an IAM user key in a K8s `Secret`, bind a Kubernetes `ServiceAccount` directly to an IAM Role (`eks.amazonaws.com/role-arn` or EKS Pod Identity association). The AWS SDK automatically exchanges a short-lived projected ServiceAccount JWT for STS credentials.",
            "**Pod Security Standards (PSS `restricted`)**: Enforce at the namespace label level (`pod-security.kubernetes.io/enforce: restricted`) so the API server rejects root containers, `hostPath`, `hostNetwork`, privilege escalation, or un-dropped capabilities.",
            "**Default-Deny `NetworkPolicy` (Cilium / Calico)**: Standard `kube-net` / `flannel` does NOT enforce `NetworkPolicy`! Pair a policy-enforcing CNI (**Cilium** eBPF or **Calico**) with a namespace-wide default-deny Ingress/Egress policy, then explicitly whitelist only Gateway -> App and App -> DB + DNS (`53`).",
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · Namespace PSS Restricted + Default-Deny NetworkPolicy + IRSA",
          caption: "Baseline zero-trust namespace posture for production workloads.",
          code: `apiVersion: v1
kind: Namespace
metadata:
  name: prod-agents
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/warn: restricted
---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: sentinel-sa
  namespace: prod-agents
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789012:role/sentinel-runtime
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: prod-agents
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]`,
        },
      ],
    },
    {
      id: "terraform-policy-as-code",
      title: "Terraform Remote State, Locking & Policy-as-Code (OPA / Kyverno)",
      summary: "Why local `terraform.tfstate` breaks teams and contains secrets, plus automated admission & IaC gates.",
      blocks: [
        {
          type: "p",
          text: "Never commit `terraform.tfstate` to Git (it stores resource IDs and often plaintext secrets) and never run `terraform apply` against local state across a team—two concurrent applies corrupt infrastructure. Store state in an encrypted remote backend (**S3 + `use_lockfile = true` / DynamoDB lock** or GCS) and gate PRs with `terraform plan`, `trivy config` / `tfsec`, and **OPA / Kyverno** cluster policies.",
        },
        {
          type: "code",
          lang: "yaml",
          label: "HCL / YAML · Terraform S3 State Locking + Kyverno Block Static Cloud Keys",
          caption: "Remote state locking in Terraform plus a Kyverno policy blocking static AWS keys in Pod env vars.",
          code: `# backend.tf (Terraform >= 1.10 native S3 lockfile or dynamodb_table)
# terraform {
#   backend "s3" {
#     bucket       = "org-tf-state-prod"
#     key          = "eks/prod/terraform.tfstate"
#     region       = "us-east-1"
#     encrypt      = true
#     use_lockfile = true
#   }
# }
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata:
  name: disallow-static-aws-keys
spec:
  validationFailureAction: Enforce
  rules:
    - name: block-aws-access-keys
      match:
        any:
          - resources: { kinds: ["Pod"] }
      validate:
        message: "Use IRSA/Pod Identity instead of static AWS_ACCESS_KEY_ID."
        pattern:
          spec:
            containers:
              - =(env):
                  - name: "!AWS_ACCESS_KEY_ID & !AWS_SECRET_ACCESS_KEY"`,
        },
      ],
    },
    {
      id: "five-scenarios-stride",
      title: "5 Cloud Security Scenarios + 5-Min STRIDE Threat Model",
      summary: "Rehearse these exact Round 4 verbal drills out loud before interviews.",
      blocks: [
        {
          type: "table",
          caption: "5 Classic Cloud Security Incident & Design Scenarios",
          headers: ["Scenario", "Immediate Containment", "Long-Term Prevention"],
          rows: [
            ["**1. Leaked AWS Key Pushed to GitHub**", "1) Deactivate/revoke key in IAM immediately (`AccessKeyId`), 2) Inspect **CloudTrail** for `AssumeRole`/`RunInstances`/`GetObject` abuse, 3) Rotate touched secrets", "Move to GitHub **OIDC** + GitHub Push Protection + Gitleaks CI + `git filter-repo` cleanup"],
            ["**2. Anomalous IAM API Spike (3 AM)**", "Revoke active STS sessions (`aws:TokenIssueTime` deny policy), isolate compromised EC2/Pod via SecurityGroup/NetworkPolicy, preserve logs/memory snapshot", "GuardDuty/CloudTrail alerts + IMDSv2 (`HopLimit=1`) + narrow IAM role scoping"],
            ["**3. Block Public S3 / GCS Org-Wide**", "Enable account-level **S3 Block Public Access** (`BlockPublicAcls`, `IgnorePublicAcls`, `BlockPublicPolicy`, `RestrictPublicBuckets`)", "Enforce Org **SCP** denying `s3:DeleteAccountPublicAccessBlock` + `trivy config` in Terraform CI"],
            ["**4. Harden CI/CD Supply Chain**", "Audit `pull_request_target` checkouts, remove static keys, tighten OIDC `sub` (`environment:production`)", "40-char SHA action pinning + Trivy CVE gate + SBOM + Cosign digest verification"],
            ["**5. 5-Min STRIDE Threat Model**", "Walk data flows & trust boundaries first (e.g., Internet -> Gateway -> Admin Port -> Upstream)", "Check **S**poofing (mTLS SAN), **T**ampering (TLS/signed images), **R**epudiation (structured audit logs), **I**nfo Disclosure (no `:9090/pprof` public!), **D**oS (timeouts/rate limit/shedder), **E**levation (non-root/RBAC)"],
          ],
        },
        {
          type: "qa",
          q: "How do you run a crisp 5-minute STRIDE threat model in a system design interview?",
          a: "1) Draw **trust boundaries** (Untrusted Internet -> TLS/mTLS Edge -> Internal Mesh -> Data Store). 2) Identify top 3 assets (`tenant identity`, `DB credentials`, `availability`). 3) Walk STRIDE on the highest-risk boundary: e.g. **Spoofing** (`X-Tenant-ID` header forgery -> strip header & extract mTLS SAN), **DoS** (Slowloris/cache stampede -> `ReadHeaderTimeout`, `singleflight`, rate limiter), **Elevation** (compromised Pod -> non-root, `cap-drop=ALL`, `NetworkPolicy`, no `docker.sock`).",
        },
      ],
    },
  ],
};
