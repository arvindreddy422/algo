import type { LearnLesson } from "./types";

export const cloudSecurityLesson: LearnLesson = {
  slug: "cloud-security",
  eyebrow: "Cloud Security, IAM, VPC, KMS & IaC · Learning Guide",
  title: "Cloud Security: AWS/GCP IAM, VPC/PrivateLink, KMS, IMDSv2, Terraform & STRIDE",
  subtitle:
    "Build standalone cloud security mastery apart from Go & K8s—then bridge it directly into Kubernetes & CI/CD: IAM evaluation & confused-deputy prevention, VPC/PrivateLink & SGs vs NACLs, KMS envelope encryption & IMDSv2, CloudTrail/GuardDuty detection, Terraform hardening, and 5-min STRIDE threat models.",
  accent: "indigo",
  readTime: "24 min read",
  objectives: [
    "Trace **AWS/GCP IAM evaluation order**, prevent **confused-deputy attacks** (`sts:ExternalId` + `aws:PrincipalOrgID`), and replace static keys with STS/Service Account impersonation.",
    "Harden **VPC perimeters** (Private subnets, stateful Security Groups vs. stateless NACLs, **VPC Endpoints / PrivateLink**), **KMS envelope encryption**, and **IMDSv2 (`HopLimit=1`)** against SSRF.",
    "Eliminate Kubernetes static cloud keys via **IRSA / EKS Pod Identity**, enforce **PSS (`restricted`)**, and isolate Pods with **Cilium/Calico default-deny `NetworkPolicy`**.",
    "Secure **Terraform remote state + modules** (`tflint`/`checkov`/`trivy config`), investigate **CloudTrail / GuardDuty / VPC Flow Logs**, and run **5-minute STRIDE threat models**.",
  ],
  prev: { href: "/kubernetes", label: "Prev: Kubernetes (Deploy -> Admin -> Security)" },
  next: { href: "/projects-blueprint", label: "Next: Flagship Go + K8s Projects" },
  relatedLinks: [
    { href: "/interview/cloud-security", label: "Cloud Security Interview Bank (52 Q&A)" },
    { href: "/go-k8s-roadmap", label: "Go + K8s 3-Month Intensive Roadmap" },
    { href: "/github-actions", label: "GitHub Actions & OIDC" },
  ],
  sections: [
    {
      id: "iam-shared-responsibility",
      title: "Shared Responsibility, AWS/GCP IAM & Cross-Account Trust",
      summary: "Why explicit deny always wins, Permission Boundaries, confused-deputy ExternalId protection, and GCP Service Account impersonation.",
      blocks: [
        {
          type: "p",
          text: "Under the **Shared Responsibility Model**, the cloud provider secures security **of** the cloud (physical data centers, hypervisors, hardware HSMs, managed control-plane hosts), while **you** secure security **in** the cloud (IAM trust/policies, VPC topology, TLS/mTLS, KMS key policies, OS/container patches, S3 public-access blocks, and CloudTrail monitoring).",
        },
        {
          type: "table",
          caption: "AWS IAM Policy Evaluation Order (Know This Cold)",
          headers: ["Step", "Rule", "Interview Significance"],
          rows: [
            ["**1. Explicit Deny**", "Any `Effect: Deny` in ANY attached policy (SCP, Boundary, Resource, Session, Identity)", "**Always wins** — cannot be overridden by any Allow statement"],
            ["**2. Org SCP / RCP**", "AWS Organizations Service Control Policy / Resource Control Policy ceiling", "Org-wide guardrails (e.g., deny `s3:PutBucketPublicAccessBlock` removal, block unapproved regions)"],
            ["**3. Permissions Boundary**", "Max permissions cap attached to a Role/User", "Lets app teams create IAM roles safely without escalating above the boundary (blocks `iam:*` self-escalation)"],
            ["**4. Identity & Resource Policies**", "IAM Role policy OR cross-account S3/KMS resource policy", "Same-account needs either Identity or Resource Allow; **cross-account requires BOTH** unless anonymous/federated"],
            ["**5. Session Policy & Audit**", "STS `AssumeRole` session scope + CloudTrail / Audit Logs", "Short-lived 15m–1h tokens with `SourceIdentity`; never mint static `AWS_ACCESS_KEY_ID` users"],
          ],
        },
        {
          type: "ul",
          items: [
            "**Confused Deputy & `sts:ExternalId`**: When granting a 3rd-party SaaS vendor cross-account `sts:AssumeRole` access, another customer on that SaaS could trick it into passing *your* Role ARN. Require a vendor-supplied secret `sts:ExternalId` (and restrict `aws:PrincipalOrgID` for internal org roles) inside the Trust Policy `Condition`.",
            "**GCP IAM Hierarchy & Token Impersonation**: GCP inherits additive IAM bindings top-down (`Organization -> Folder -> Project -> Resource`) with **Deny Policies** overriding Allows. Never download Service Account JSON key files—grant `roles/iam.serviceAccountTokenCreator` for short-lived OAuth2 impersonation or GKE Workload Identity.",
          ],
        },
        {
          type: "code",
          lang: "json",
          label: "JSON · Cross-Account Least-Privilege Trust Policy (Condition-Guarded)",
          caption: "Restricts who can assume the role (`aws:PrincipalOrgID`), prevents confused deputy (`sts:ExternalId`), and limits regions (`aws:RequestedRegion`).",
          code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "AWS": "arn:aws:iam::111122223333:role/ci-deployer" },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "aws:PrincipalOrgID": "o-a1b2c3d4e5",
          "sts:ExternalId": "tenant-prod-98f2a1"
        },
        "StringEqualsIfExists": {
          "aws:RequestedRegion": ["ap-south-1", "us-east-1"]
        }
      }
    }
  ]
}`,
        },
      ],
    },
    {
      id: "vpc-kms-imdsv2",
      title: "VPC Networking, Security Groups vs NACLs, KMS & IMDSv2",
      summary: "Pure cloud-infrastructure security controls: PrivateLink, stateful vs. stateless filtering, KMS envelope encryption, and stopping SSRF metadata theft.",
      blocks: [
        {
          type: "h",
          text: "1. VPC Perimeter, Security Groups vs. NACLs & PrivateLink",
        },
        {
          type: "table",
          caption: "Cloud Network Filtering & Private Connectivity",
          headers: ["Control", "Behavior & Scope", "Best-Practice Usage"],
          rows: [
            ["**Public vs. Private Subnets**", "Route table sends `0.0.0.0/0` to IGW (public) vs. NAT Gateway or none (private)", "Only ALB/NLB & NAT sit in public subnets; **app servers, worker nodes & RDS always live in private subnets**"],
            ["**Security Groups (SGs)**", "**Stateful** (return traffic auto-allowed), **Allow-only**, attached to ENI/resource", "Default workload firewall: e.g., DB SG allows `5432` **only** from App SG ID (never `0.0.0.0/0`)"],
            ["**Network ACLs (NACLs)**", "**Stateless** (must allow inbound AND ephemeral `1024–65535` return), numbered rules with **Explicit Deny**", "Subnet perimeter emergency brake (e.g., drop a DDoS/attacker CIDR at rule `#50` before reaching instances)"],
            ["**VPC Endpoints / PrivateLink**", "Gateway Endpoint (S3/DynamoDB) or Interface Endpoint ENI (STS/ECR/Secrets Manager)", "Keeps cloud API calls **inside the AWS/GCP private backbone**, eliminating NAT costs and internet exposure"],
            ["**ALB + AWS WAF**", "L7 TLS 1.3 termination (`ELBSecurityPolicy-TLS13-1-2-2021-06`) + managed WAF rules", "Rate-limiting, geo-blocking, OWASP SQLi/XSS rules before traffic hits VPC workloads"],
          ],
        },
        {
          type: "h",
          text: "2. KMS Envelope Encryption & IMDSv2 SSRF Defense",
        },
        {
          type: "ul",
          items: [
            "**KMS Envelope Encryption**: AWS KMS `Encrypt` maxes out at 4 KB, so apps call `GenerateDataKey` -> KMS returns a plaintext **Data Encryption Key (DEK)** + a CMK-encrypted copy of the DEK. The app encrypts gigabytes locally with the plaintext DEK (AES-GCM), stores the encrypted DEK next to the ciphertext, and wipes the plaintext DEK from RAM. Lock the KMS **Key Policy** with `kms:ViaService` so a compromised role cannot decrypt directly outside approved services (S3/Secrets Manager).",
            "**IMDSv2 (Stopping SSRF Credential Theft)**: Under legacy IMDSv1, an SSRF bug (`GET http://169.254.169.254/latest/meta-data/iam/security-credentials/...`) silently steals the instance's IAM Role token! Enforcing **IMDSv2** (`HttpTokens: required`) mandates an HTTP `PUT` session token with custom `X-aws-ec2-metadata-token-ttl-seconds` header, while setting **`HttpPutResponseHopLimit: 1`** blocks containers on a bridge network from reaching host IMDS altogether.",
          ],
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Enforce IMDSv2 (HopLimit=1) & Account-Wide EBS Encryption",
          caption: "Baseline EC2/Compute hardening commands tested routinely in Cloud Security rounds.",
          code: `# Require IMDSv2 + set HopLimit=1 (blocks Pod/Docker containers hitting node metadata!)
aws ec2 modify-instance-metadata-options \\
  --instance-id i-0abc123def4567890 \\
  --http-tokens required \\
  --http-put-response-hop-limit 1 \\
  --http-endpoint enabled

# Enforce default EBS encryption across the region
aws ec2 enable-ebs-encryption-by-default --region ap-south-1`,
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
      title: "Terraform Remote State, Security Modules & Policy-as-Code",
      summary: "Securing `terraform.tfstate`, wiring IMDSv2/KMS/Private Subnets in modules, and gating IaC with Checkov/Trivy/Kyverno.",
      blocks: [
        {
          type: "p",
          text: "Never commit `terraform.tfstate` to Git (it stores resource ARNs and often plaintext secrets in outputs/state) and never run `terraform apply` against local state across a team—two concurrent applies corrupt infrastructure. Store state in an encrypted, versioned remote backend (**S3 + `use_lockfile = true` / DynamoDB lock** or GCS) locked down by IAM/KMS, and gate every PR with `terraform plan`, `tflint`, `checkov` / `trivy config`, and **OPA / Kyverno** cluster policies.",
        },
        {
          type: "code",
          lang: "ini",
          label: "TERRAFORM · Encrypted S3 State Lock + IMDSv2 / KMS-Guarded Module Controls",
          caption: "Core Terraform security controls expected in IaC PR reviews (`tflint` + `checkov` verify these automatically).",
          code: `# 1. backend.tf — encrypted, locked remote state (Terraform >= 1.10 use_lockfile)
# terraform {
#   backend "s3" {
#     bucket       = "org-tf-state-prod"
#     key          = "eks/prod/terraform.tfstate"
#     region       = "ap-south-1"
#     encrypt      = true
#     kms_key_id   = "arn:aws:kms:ap-south-1:123456789012:key/tf-state-cmk"
#     use_lockfile = true
#   }
# }

# 2. Enforce S3 public access block + KMS CMK encryption + versioned state bucket
# 3. Drift & State Safety:
#    - terraform plan -out=tfplan && terraform apply tfplan   (never blind apply)
#    - Detect out-of-band console edits: terraform plan -detailed-exitcode
#    - Safe refactors without destroying live infra: moved { from = ... to = ... } & import { to = ... id = "..." }
# 4. Node launch template enforces IMDSv2 + hop limit 1:
# metadata_options {
#   http_endpoint               = "enabled"
#   http_tokens                 = "required"
#   http_put_response_hop_limit = 1
# }`,
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · Kyverno Policy Blocking Static Cloud Keys in Pods",
          caption: "Admission-level Policy-as-Code backup alongside Project 2's Go Validating Webhook.",
          code: `apiVersion: kyverno.io/v1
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
      title: "Detection (CloudTrail/GuardDuty/Flow Logs), 5 IR Scenarios & STRIDE",
      summary: "Cloud detection telemetry plus the exact Round 4 verbal drills and 5-minute STRIDE framework.",
      blocks: [
        {
          type: "h",
          text: "1. Cloud Detection Telemetry (What Logs Answer Which Question)",
        },
        {
          type: "ul",
          items: [
            "**CloudTrail (Control-Plane Audit)**: Who called `AssumeRole`, `CreateAccessKey`, `PutBucketPolicy`, or `StopLogging`? Always ship CloudTrail org-wide into a locked central security account S3 bucket with log-file validation enabled.",
            "**VPC Flow Logs (East/West & Egress Telemetry)**: Captures IP/Port/Protocol/`ACCEPT|REJECT` without packet payloads—critical for spotting C2 beacons, port scans, or unexpected egress from private subnets.",
            "**Amazon GuardDuty / GCP SCC**: Managed threat detection correlating CloudTrail, VPC Flow Logs, DNS logs, and EKS Audit Logs (e.g., `PrivilegeEscalation:IAMUser/AnomalousBehavior` or crypto-mining DNS lookups).",
            "**AWS Config**: Continuous configuration compliance inventory (alerts immediately when a security group opens `0.0.0.0/0:22` or an S3 bucket flips public).",
          ],
        },
        {
          type: "h",
          text: "2. 5 Cloud Security Incident Scenarios + 5-Min STRIDE",
        },
        {
          type: "table",
          caption: "5 Classic Cloud Security Incident & Design Scenarios",
          headers: ["Scenario", "Immediate Containment", "Long-Term Prevention"],
          rows: [
            ["**1. Leaked AWS Key Pushed to GitHub**", "1) Deactivate/revoke key in IAM immediately (`AccessKeyId`), 2) Inspect **CloudTrail** for `AssumeRole`/`RunInstances`/`GetObject` abuse, 3) Rotate touched secrets", "Move to GitHub **OIDC** + GitHub Push Protection + Gitleaks CI + `git filter-repo` cleanup"],
            ["**2. Anomalous IAM API Spike (3 AM)**", "Attach `aws:TokenIssueTime` explicit deny to revoke active STS sessions, isolate compromised EC2/Pod via SG/NetworkPolicy, snapshot EBS/logs", "GuardDuty/CloudTrail alerts + IMDSv2 (`HopLimit=1`) + narrow IAM Role conditions & Permission Boundaries"],
            ["**3. Block Public S3 / GCS Org-Wide**", "Enable account-level **S3 Block Public Access** (`BlockPublicAcls`, `IgnorePublicAcls`, `BlockPublicPolicy`, `RestrictPublicBuckets`)", "Enforce Org **SCP** denying `s3:DeleteAccountPublicAccessBlock` + `trivy config` / `checkov` in Terraform CI"],
            ["**4. Harden CI/CD Supply Chain**", "Audit `pull_request_target` checkouts, remove static keys, tighten OIDC `sub` (`environment:production`)", "40-char SHA action pinning + Trivy CVE gate + SBOM + Cosign digest verification"],
            ["**5. 5-Min STRIDE Threat Model**", "Walk data flows & trust boundaries first (e.g., Internet -> Gateway -> Admin Port -> Upstream)", "Check **S**poofing (mTLS SAN), **T**ampering (TLS/signed images), **R**epudiation (CloudTrail/audit logs), **I**nfo Disclosure (no `:9090/pprof` public!), **D**oS (rate limit/shedder), **E**levation (non-root/RBAC/IAM boundary)"],
          ],
        },
        {
          type: "qa",
          q: "How do you run a crisp 5-minute STRIDE threat model in a system design interview?",
          a: "1) Draw **trust boundaries** (Untrusted Internet -> TLS/mTLS Edge -> Internal VPC/Mesh -> KMS/Data Store). 2) Identify top 3 assets (`tenant identity`, `DB credentials`, `availability`). 3) Walk STRIDE on the highest-risk boundary: e.g. **Spoofing** (`X-Tenant-ID` header forgery -> strip header & extract mTLS SAN), **DoS** (Slowloris/cache stampede -> `ReadHeaderTimeout`, `singleflight`, rate limiter), **Elevation** (compromised Pod -> non-root, `cap-drop=ALL`, IMDSv2 `HopLimit=1`, `NetworkPolicy`, least-privilege IAM).",
        },
      ],
    },
  ],
};
