import type { InterviewTrack } from "./types";

export const cloudSecurityInterview: InterviewTrack = {
  slug: "cloud-security",
  title: "Cloud Security, IAM & Terraform Question Bank",
  blurb:
    "52 tricky, scenario-driven Cloud Security interview questions—covering AWS/GCP IAM evaluation & confused deputy prevention, VPC/SGs/NACLs/PrivateLink, KMS envelope encryption & IMDSv2, IRSA & K8s admission security, Terraform state/IaC gates, CloudTrail IR, and STRIDE.",
  guideHref: "/cloud-security",
  guideLabel: "Cloud Security & IAM Guide",
  levels: [
    {
      id: "iam-identity",
      title: "1. IAM Evaluation, Trust Policies & Cross-Account STS",
      subtitle: "Identity Control Plane · Least Privilege",
      focus: "Explicit Deny, SCPs, Permission Boundaries, Confused Deputy, OIDC, and GCP impersonation.",
      topics: [
        {
          id: "iam-eval-qa",
          title: "AWS & GCP IAM Mechanics",
          questions: [
            {
              q: "Trace the exact AWS IAM evaluation order when a Role has an Identity Policy, a Permissions Boundary, an Org SCP, and an S3 Bucket Policy.",
              hint: "Explicit Deny wins at every layer; Permissions Boundary and SCP act as ceilings.",
              a: "1) **Explicit Deny** anywhere immediately denies. 2) **Org SCP** must allow the action (ceiling). 3) **Permissions Boundary** (if attached) must allow it. 4) **Session policy** (if assumed with one) must allow it. 5) For same-account resources, Identity Allow **or** Resource Allow suffices; for **cross-account**, **both** Identity Policy and Resource Policy must Allow.",
            },
            {
              q: "Why does attaching an Allow statement to an IAM Role still result in `AccessDenied` even when no Explicit Deny exists anywhere in that account?",
              hint: "Three possible ceilings sit above or across the Identity policy.",
              a: "Common culprits: (1) an **AWS Organizations SCP** at the OU/root denies or omits the action, (2) a **Permissions Boundary** on the Role omits the action, (3) a **VPC Endpoint Policy** blocks it when routed via PrivateLink, or (4) it is a **cross-account** call and the target resource policy doesn't allow the Role.",
            },
            {
              q: "What is a IAM Permissions Boundary and why do platform teams attach it to developer-created roles?",
              hint: "Preventing privilege escalation via `iam:CreateRole` + `iam:AttachRolePolicy`.",
              a: "A Permissions Boundary sets the **maximum permissions** an IAM entity can ever have, even if it has broad IAM permissions. Platform teams grant devs permission to create app roles **only with `Condition: iam:PermissionsBoundary`** attached—otherwise a dev could create a new role with `AdministratorAccess` and assume it to escalate privileges.",
            },
            {
              q: "What is the **Confused Deputy problem** in cross-account `sts:AssumeRole`, and how does `sts:ExternalId` stop it?",
              hint: "A 3rd-party SaaS holds trust to multiple customers' AWS accounts.",
              a: "If Vendor X has a single AWS account trusting Customer A and Customer B, Customer B might guess Customer A's Role ARN and tell Vendor X to ingest from A's ARN. Requiring a secret per-tenant **`sts:ExternalId`** in the Trust Policy `Condition` guarantees Vendor X only assumes the role on behalf of the tenant that actually owns that ExternalId.",
            },
            {
              q: "An engineer leaves or an STS temporary credential is feared leaked at 3 AM. You cannot change IAM passwords—how do you invalidate already-issued STS tokens immediately?",
              hint: "Attach an explicit Deny scoped by `aws:TokenIssueTime`.",
              a: "STS tokens cannot be deleted individually, so attach an inline **Explicit Deny** (`*`) conditioned on `DateLessThan: { aws:TokenIssueTime: \"<current-UTC-timestamp>\" }` (AWS's built-in `AWSRevokeOlderSessions` pattern) so every session minted before that moment is rejected.",
            },
            {
              q: "In AWS vs. GCP, why do cross-account Roles and OIDC beat long-lived IAM User keys (`AKIA...`)?",
              hint: "Static secrets leak in git history, logs, and disk snapshots; STS tokens auto-expire.",
              a: "IAM user keys never expire unless manually rotated and are single-factor bearer credentials. OIDC and `sts:AssumeRole` issue short-lived (15m–1h) dynamically scoped tokens audited in CloudTrail with exact session identity, eliminating secret rotation and static leakage.",
            },
            {
              q: "How should CI/CD (GitHub Actions) authenticate to GCP or AWS without storing long-lived JSON Service Account keys or `AWS_SECRET_ACCESS_KEY`?",
              hint: "Workload Identity Federation / OIDC provider + strict `sub` claim.",
              a: "Register GitHub's OIDC issuer (`token.actions.githubusercontent.com`), configure `id-token: write`, and restrict the trust policy `sub` condition to `repo:org/app:environment:production` (never wildcard `repo:org/*`).",
            },
            {
              q: "In GCP IAM, how do IAM Deny Policies interact with inherited Organization -> Folder -> Project bindings?",
              hint: "Allows accumulate downward; Denies win across the hierarchy.",
              a: "Allow roles in GCP are **additive** down the hierarchy (`Org -> Folder -> Project -> Resource`). A **GCP IAM Deny Policy** attached at Org/Folder/Project overrides any Allow permission (even `Owner`) anywhere at or below that node.",
            },
            {
              q: "What condition keys lock down internal AWS cross-account roles against accidental external exposure?",
              hint: "`aws:PrincipalOrgID`, `aws:RequestedRegion`, `aws:PrincipalArn`.",
              a: "Require **`aws:PrincipalOrgID`** matching your AWS Organization ID on bucket/KMS/trust policies, pair **`aws:RequestedRegion`** to block unused regions, and use **`aws:PrincipalIsAWSService`** when granting AWS services access rather than wide wildcards.",
            },
            {
              q: "Why is `iam:PassRole` considered a high-severity privilege-escalation permission?",
              hint: "Passing an admin role into EC2, Lambda, or ECS lets you execute code as that role.",
              a: "Even without `sts:AssumeRole`, a user holding `ec2:RunInstances` + unfiltered `iam:PassRole` on `*` can boot an instance attached to an Admin Instance Profile, SSH/SSM in, and steal admin credentials from metadata. Always constrain `iam:PassRole` resources and **`iam:PassedToService`**.",
            },
            {
              q: "When does an S3 Bucket Policy grant access WITHOUT needing an IAM Identity Policy on the caller (and vice versa)?",
              hint: "Same-account callers vs. cross-account callers vs. Explicit Deny.",
              a: "Within the **same AWS account**, either an IAM Identity Policy allow **or** an S3 Bucket Policy allow grants access (unless either has an Explicit Deny). Across **different AWS accounts**, **both** the caller's IAM policy and the target S3 Bucket Policy must explicitly allow the action.",
            },
            {
              q: "What is the safest way for a local developer on GCP to run privileged admin tasks without downloading a Service Account JSON key?",
              hint: "Service Account impersonation with `roles/iam.serviceAccountTokenCreator`.",
              a: "Grant short-term **`roles/iam.serviceAccountTokenCreator`** and run `gcloud ... --impersonate-service-account=...` (with Cloud Audit Logs recording both the human identity and the impersonated SA), avoiding plaintext JSON keys on developer laptops.",
            },
          ],
        },
      ],
    },
    {
      id: "vpc-kms-imdsv2",
      title: "2. VPC Networking, Security Groups vs NACLs, KMS & IMDSv2",
      subtitle: "Cloud Infrastructure Perimeter & Data Protection",
      focus: "Private subnets, PrivateLink endpoints, stateful vs stateless filters, KMS envelope encryption, and SSRF protection.",
      topics: [
        {
          id: "vpc-kms-qa",
          title: "Network Segmentation, Encryption & Metadata Hardening",
          questions: [
            {
              q: "Compare AWS Security Groups (SGs) and Network ACLs (NACLs). When do you actually need a NACL?",
              hint: "Stateful vs stateless; allow-only vs explicit-deny; resource vs subnet.",
              a: "**Security Groups** are **stateful** (return packets auto-allowed), **allow-only**, and bind to ENIs—used everywhere for microservice-to-DB allowlisting (SG-referencing-SG). **NACLs** are **stateless** (you must allow both inbound and ephemeral `1024–65535` return ports), bound at the **subnet** level, and support **Explicit Deny**—useful as an emergency perimeter block against an attacking CIDR.",
            },
            {
              q: "Why should backend pods, RDS, and workers run in Private Subnets even if an ALB sits in front?",
              hint: "Prevent accidental public IPs, lateral scanning, and unmediated inbound paths.",
              a: "Private subnets have no route to an Internet Gateway (`IGW`), so instances cannot accidentally become reachable over public IPs even if someone opens a permissive Security Group (`0.0.0.0/0`). Inbound traffic enters strictly via the Public-subnet ALB/NLB.",
            },
            {
              q: "How do AWS VPC Endpoints / PrivateLink reduce BOTH attack surface AND NAT Gateway bills?",
              hint: "S3, ECR image pulls, STS, and Secrets Manager stay inside the AWS backbone.",
              a: "A **Gateway Endpoint** (S3, DynamoDB) or **Interface Endpoint / PrivateLink** (ECR, STS, Secrets Manager, KMS) routes API traffic inside the AWS private network instead of traversing a NAT Gateway/public internet—eliminating public egress exposure and per-GB NAT data-processing charges.",
            },
            {
              q: "Explain **KMS Envelope Encryption** step-by-step and why apps don't send multi-MB payloads directly to KMS.",
              hint: "4 KB KMS payload limit -> GenerateDataKey -> plaintext DEK + encrypted DEK.",
              a: "KMS limits direct `Encrypt` payloads to **4 KB** and adds network latency. With envelope encryption, your app calls `kms:GenerateDataKey`, receives a **plaintext Data Encryption Key (DEK)** and a **CMK-encrypted DEK**, encrypts arbitrarily large files locally via AES-GCM, stores `{ciphertext + encryptedDEK}`, and zeroes the plaintext DEK from RAM.",
            },
            {
              q: "Why do KMS Key Policies differ from regular AWS IAM policies—and why can't even Root use a KMS key if `Condition`/Key Policy blocks it?",
              hint: "Explicit delegation to account root (`\"AWS\": \"arn:aws:iam::ACCOUNT:root\"`) is mandatory in the Key Policy.",
              a: "Unlike other AWS services, IAM Identity Policies **do not work by default** on a KMS key unless the KMS **Key Policy** itself explicitly delegates trust to the account (`Enable IAM User Permissions`). Even then, adding `kms:ViaService` ensures only S3/RDS/Secrets Manager can invoke `Decrypt`, stopping lateral decryption from a compromised EC2 role.",
            },
            {
              q: "Walk through an **IMDSv1 SSRF exploit** and explain the two exact flags that defeat it completely on EC2/EKS nodes.",
              hint: "`HttpTokens: required` (IMDSv2) + `HttpPutResponseHopLimit: 1`.",
              a: "With IMDSv1, an SSRF bug (`curl http://169.254.169.254/...`) lets an attacker read temporary IAM credentials via a simple `GET`. **IMDSv2** (`http-tokens=required`) requires an HTTP `PUT` with custom header to mint a session token (blocked by standard GET SSRFs/open proxies). Setting **`http-put-response-hop-limit=1`** additionally decrements TTL so **Docker/K8s Pods** bridged behind a veth interface cannot reach host node IMDS at all.",
            },
            {
              q: "What is the security risk of `0.0.0.0/0` egress Security Groups on worker nodes, and how do teams harden egress in cloud environments?",
              hint: "Data exfiltration and reverse shells; DNS Firewall + NetworkFirewall / PrivateLink.",
              a: "Unrestricted outbound allows compromised workloads to exfiltrate data or beacon to C2 servers. Production clusters combine K8s **default-deny `NetworkPolicy`** (blocking arbitrary Pod egress) with **VPC Endpoints**, **Route 53 DNS Firewall** allowlists, and egress NAT/Firewall inspection.",
            },
            {
              q: "Why should TLS termination at an ALB use modern policies (e.g. TLS 1.3 / `ELBSecurityPolicy-TLS13-1-2-2021-06`) AND still pair with mTLS or origin auth behind the LB?",
              hint: "SSL stripping / internal east-west sniffing if backend hops are plaintext inside multi-tenant VPCs.",
              a: "Disabling TLS 1.0/1.1 & weak CBC ciphers satisfies compliance and prevents downgrade attacks, while terminating at ALB + **re-encrypting (HTTPS/mTLS)** to `sentinel-gw`/Pods prevents lateral snooping inside shared subnets and cryptographically authenticates the caller.",
            },
            {
              q: "A developer disables AWS S3 Server-Side Encryption defaults—how can a security engineer enforce encryption in transit and at rest via Bucket Policy?",
              hint: "Deny `aws:SecureTransport: false` and deny `s3:PutObject` without `x-amz-server-side-encryption`.",
              a: "Attach two explicit **Deny** rules: (1) Deny `*` when `Bool: { \"aws:SecureTransport\": \"false\" }` (blocks plaintext HTTP), and (2) Deny `s3:PutObject` when `StringNotEquals: { \"s3:x-amz-server-side-encryption\": \"aws:kms\" }` (paired with an Org SCP protecting bucket policies).",
            },
            {
              q: "How does AWS Secrets Manager auto-rotation minimize blast radius without dropping active DB connections?",
              hint: "Dual-user / alternating DB secret versions (`AWSCURRENT` vs `AWSPENDING`).",
              a: "A rotation Lambda creates a new DB password version labeled **`AWSPENDING`**, tests it against RDS, promotes it to **`AWSCURRENT`**, and keeps **`AWSPREVIOUS`** briefly valid—letting apps refresh pools gracefully on auth error or TTL without downtime.",
            },
            {
              q: "How can an attacker abuse an exposed public S3 bucket vs. a misconfigured S3 Presigned URL?",
              hint: "Bucket listing/ACL leaks vs. overly long presigned expiry / PUT overwrite without `Content-Length`/`Content-Type` bounds.",
              a: "Public buckets leak data wholesale; presigned URLs bypass IAM if TTL is days long or lacks signed conditions (`content-length-range`, `content-type`, exact key prefix). Keep presigned URL TTLs to seconds/minutes, scope IAM permissions of the signing role strictly, and block public ACLs org-wide.",
            },
            {
              q: "What protects AWS Secrets / KMS keys when running RDS + EKS inside private subnets?",
              hint: "PrivateLink VPC endpoints for STS/SecretsManager/KMS + IRSA + DB TLS (`sslmode=verify-full`).",
              a: "Route STS/Secrets Manager/KMS calls over **VPC Interface Endpoints** (no NAT/internet hop), grant Pods minimal access via **IRSA/Pod Identity**, enforce `rds.force_ssl = 1` (`verify-full`), and restrict RDS Security Group ingress strictly to the EKS node/Pod SG.",
            },
          ],
        },
      ],
    },
    {
      id: "k8s-cloud-security",
      title: "3. Kubernetes Cloud Security, Webhooks & AI Agent Isolation",
      subtitle: "Workload Identity · Admission Pipeline · Zero-Trust Pods",
      focus: "IRSA/Pod Identity, Mutating vs Validating admission order, PSS restricted, RBAC, and MCP/SSRF guardrails.",
      topics: [
        {
          id: "k8s-sec-qa",
          title: "K8s Identity, Admission Controllers & Network Isolation",
          questions: [
            {
              q: "How does **IRSA / EKS Pod Identity** deliver AWS credentials to a Pod without storing static keys in Kubernetes Secrets?",
              hint: "Projected ServiceAccount OIDC JWT exchanged via `sts:AssumeRoleWithWebIdentity`.",
              a: "Kubernetes injects a short-lived, audience-scoped projected **ServiceAccount JWT** into the Pod; the AWS SDK exchanges it via **`sts:AssumeRoleWithWebIdentity`** (or EKS Pod Identity Agent) for temporary STS credentials scoped exclusively to that `(namespace, ServiceAccount)` trust policy.",
            },
            {
              q: "Why are **Mutating Admission Webhooks** invoked **before** **Validating Admission Webhooks** in `kube-apiserver`?",
              hint: "Default injection must happen first so validation checks the final settled Pod spec.",
              a: "Mutating webhooks run first (e.g., injecting sidecars, `automountServiceAccountToken: false`, or default `securityContext`). Object schema validation and **Validating webhooks** (OPA/Kyverno/Project 2 Go webhook) run next so policies validate the *final* object—guaranteeing a mutating webhook cannot silently introduce non-compliant fields afterward.",
            },
            {
              q: "What is the availability risk of `failurePolicy: Fail` vs `Ignore` on a Pod Admission Webhook, and how do you avoid locking yourself out of your cluster?",
              hint: "`kube-system` failure deadlock if your webhook crashes while blocking all Pods.",
              a: "If a webhook server crashes with `failurePolicy: Fail` matching all namespaces, Kubernetes cannot even schedule a replacement webhook Pod or CNI pod! Always exclude **`kube-system`** (via `namespaceSelector`), deploy >=2 webhook replicas across nodes with a PDB, and keep timeouts short (`timeoutSeconds: 3–5`).",
            },
            {
              q: "Compare **Pod Security Standards (`restricted`)**, **Kyverno / OPA Gatekeeper**, and a **custom Go `controller-runtime` webhook**.",
              hint: "Built-in namespace baseline vs. declarative YAML policy vs. domain-specific/AI CRD enforcement.",
              a: "**PSS (`restricted`)** is zero-ops built into the API server for standard baseline hardening (`non-root`, `cap-drop=ALL`, seccomp). **Kyverno/OPA** enforces org-wide rules declaratively (`no :latest`, `no static AWS keys`). A custom **Go controller/webhook** shines when reconciling dynamic resources (auto-creating `NetworkPolicy` + `AgentPolicy` CRDs with unit/envtest coverage).",
            },
            {
              q: "Why does deploying a `NetworkPolicy` on a cluster using `flannel` silently succeed (`kubectl apply`) yet **allow all blocked traffic**?",
              hint: "Kubernetes accepts the CRD/API object even when the CNI doesn't enforce it!",
              a: "`kube-apiserver` stores `NetworkPolicy` objects regardless of CNI capability. Basic overlay plugins like `flannel` do not implement `NetworkPolicy` enforcement—you must run a policy-enforcing CNI like **Cilium** (eBPF) or **Calico**, and verify enforcement with an actual blocked `curl` test.",
            },
            {
              q: "You apply a strict **default-deny egress** `NetworkPolicy` in namespace `prod` and add an allow rule for Postgres port `5432`—why do Pods suddenly start failing DB lookups with connection errors?",
              hint: "DNS (`kube-dns` / CoreDNS UDP & TCP port 53) was blocked!",
              a: "Once ANY egress `NetworkPolicy` selects a Pod, **all** unlisted egress is blocked—including UDP/TCP port **53** to `kube-dns` in `kube-system`. Always add an explicit DNS egress rule alongside DB/API rules.",
            },
            {
              q: "How does `automountServiceAccountToken: false` limit blast radius after an app Pod RCE?",
              hint: "Stops reading `/var/run/secrets/kubernetes.io/serviceaccount/token` to probe the K8s API.",
              a: "By default every Pod mounts a ServiceAccount bearer token granting `kube-apiserver` identity (`system:serviceaccount:ns:default`). Disabling automount (`false`) ensures an RCE attacker inside the web Pod cannot query K8s API endpoints or leverage accidental RBAC grants.",
            },
            {
              q: "Explain the RBAC escalation trap with **`bind`**, **`escalate`**, or wildcard **`secrets` / `pods/exec`** permissions in a Kubernetes `Role`.",
              hint: "Reading secrets across namespace or `pods/exec` into a more-privileged Pod.",
              a: "Granting `get/list` on `secrets` lets an attacker read every token/credential in the namespace; granting `pods/exec` allows running shells inside *other* high-privilege Pods (like vault/agent Pods) and inheriting their ServiceAccount/IRSA identity; `bind`/`escalate` lets a user assign stronger Roles than they possess.",
            },
            {
              q: "How do you secure an **AI / MCP Tool-Calling Pod** inside Kubernetes against **prompt-injected SSRF & data exfiltration**?",
              hint: "Combine default-deny egress + mTLS sidecar/gateway allowlisting + custom `AgentPolicy`.",
              a: "1) Put the agent in a PSS `restricted`, default-deny `NetworkPolicy` namespace so it **cannot** reach arbitrary IPs or node `169.254.169.254` IMDS directly. 2) Force all outbound tool calls through **`sentinel-gw` over mTLS**, which checks `AgentPolicy` domain/tool allowlists, strips spoofing headers, injects short-lived tool credentials, and emits structured audit logs.",
            },
            {
              q: "Why should EKS/GKE Kubernetes **etcd Secrets** still use **KMS Envelope Encryption** (`EncryptionConfiguration`) + **External Secrets Operator** even though worker RBAC is locked down?",
              hint: "Snapshots of `etcd` volumes are plaintext base64 without KMS encryption at rest.",
              a: "Native Secrets are only base64-encoded inside `etcd`! Anyone gaining access to `etcd` backups, EBS snapshots, or overly broad backup IAM permissions gets every secret in plaintext unless KMS envelope encryption encrypts Secrets inside `etcd`—and ESO keeps Secret lifecycle/rotation in AWS Secrets Manager.",
            },
            {
              q: "Compare `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: [\"ALL\"] }`, and `readOnlyRootFilesystem: true`.",
              hint: "UID 0 check vs setuid/execve caps vs writable binary tampering.",
              a: "`runAsNonRoot` prevents booting as UID 0; `allowPrivilegeEscalation: false` sets Linux `no_new_privs` (blocking `setuid` root binaries); `drop: [\"ALL\"]` strips kernel capabilities (`NET_RAW`, `SYS_ADMIN`); `readOnlyRootFilesystem: true` stops attackers writing webshells/malware into `/app` or `/usr/bin` (pairing with a tiny `tmpfs`/`emptyDir` for `/tmp`).",
            },
            {
              q: "Why is `CAP_NET_RAW` dangerous enough to drop by default in Kubernetes Pods?",
              hint: "ARP/ICMP spoofing and DNS spoofing inside the node bridge network.",
              a: "`CAP_NET_RAW` lets a container craft raw packets inside the Pod/bridge network, enabling MitM/ARP spoofing against co-located Pods on the same node or bypassing L4 filters. Dropping `ALL` removes it cleanly (modern Go/Python apps rarely need raw sockets).",
            },
            {
              q: "In `controller-runtime`, why must a Security Guardrail Reconciler be **idempotent** and **level-triggered**, and why use `SetControllerReference`?",
              hint: "Watch events can drop/coalesce; `OwnerReference` drives cascading cleanup + watches child deletions.",
              a: "A controller compares **desired state vs. actual state** every `Reconcile(ctx, req)` using informer caches (never trusting single events). Calling `CreateOrUpdate` idempotently self-heals a deleted `NetworkPolicy` within seconds, and `SetControllerReference` triggers `Reconcile` automatically whenever an attacker deletes or edits that `NetworkPolicy`.",
            },
          ],
        },
      ],
    },
    {
      id: "terraform-cicd-ir",
      title: "4. Terraform IaC, Supply-Chain CI/CD, Detection & Live IR",
      subtitle: "Remote State · OIDC Supply Chain · CloudTrail Forensics · STRIDE",
      focus: "Terraform state locking, Checkov/Trivy/Cosign gates, CloudTrail/GuardDuty triage, and 5-minute STRIDE drills.",
      topics: [
        {
          id: "tf-cicd-ir-qa",
          title: "IaC Security, Supply Chain & Incident Response",
          questions: [
            {
              q: "Why is storing `terraform.tfstate` in Git or on a laptop a severe security AND reliability bug?",
              hint: "Plaintext secrets inside state + concurrent apply drift/corruption.",
              a: "`terraform.tfstate` stores plaintext values of DB passwords, private keys, and outputs (`sensitive = true` only hides CLI stdout, NOT state JSON!). Local state also causes concurrent `apply` races. Always store state in **encrypted remote S3/GCS with locking** (`use_lockfile = true` / DynamoDB) and strict KMS/IAM access.",
            },
            {
              q: "How do `tflint`, `checkov` / `trivy config`, and **OPA/Conftest** complement each other in a Terraform PR pipeline?",
              hint: "Syntax/provider deprecation lint vs. static security misconfig scan (`plan.json`).",
              a: "`tflint` catches provider-specific bugs, invalid instance types, and deprecated syntax; **`checkov` / `trivy config`** flags security misconfigurations (unencrypted S3, public RDS, IMDSv1, `0.0.0.0/0` SGs); **OPA** can evaluate generated `terraform show -json tfplan` to enforce org policy before `apply` runs.",
            },
            {
              q: "Why should production Terraform CI **apply** run via short-lived **GitHub OIDC** inside a Protected Environment instead of locally from engineer laptops?",
              hint: "Immutable audit trail, PR peer review, least-privilege automation vs admin laptops.",
              a: "Running `apply` from Protected Environments ensures every infra change is peer-reviewed, passes `plan` + `checkov` gates, leaves a verifiable commit SHA in CloudTrail via OIDC session tags, and avoids distributing admin cloud credentials to laptops.",
            },
            {
              q: "What supply-chain attack does pinning GitHub Actions to a **40-char commit SHA** stop that version tags like `@v4` do not?",
              hint: "Mutable Git tags can be force-pushed after compromise.",
              a: "Git tags (`@v4`) are mutable pointers; if an upstream maintainer account or repo is compromised and force-pushes `@v4` to malicious code, every CI run silently executes it. A 40-char SHA is cryptographically content-addressed and immutable.",
            },
            {
              q: "Explain the difference between **Trivy vulnerability scanning**, generating an **SBOM**, and **Cosign image signing** (verified via Kyverno).",
              hint: "Known CVEs at build time -> software bill of materials for zero-days -> proving artifact provenance at deploy time.",
              a: "**Trivy** blocks known Critical/High CVEs at build time; an **SBOM** (SPDX/CycloneDX) inventories every library so when a *new* CVE drops tomorrow you know which images are affected without re-scanning containers; **Cosign** + Kyverno guarantees K8s only deploys immutable digests actually built by your trusted CI workflow.",
            },
            {
              q: "Walk through your exact **first 15 minutes** if `Gitleaks` or GitHub flags a leaked `AWS_ACCESS_KEY_ID` pushed to a public repo.",
              hint: "Revoke/disable FIRST, then CloudTrail forensics, then rotate/clean history.",
              a: "1) **Deactivate/revoke** the key in IAM immediately (don't blindly delete before capturing its `LastUsed` audit metadata, or disable first). 2) Query **CloudTrail** by `userIdentity.accessKeyId` for every API call (`AssumeRole`, `CreateUser`, `RunInstances`, `GetSecretValue`, S3 `GetObject`). 3) Rotate all touched DB/API secrets & terminate unauthorized resources. 4) Rewrite git history (`git filter-repo`) + move CI to **OIDC** + enable GitHub Push Protection.",
            },
            {
              q: "At 3 AM GuardDuty fires `PrivilegeEscalation:IAMUser/AnomalousBehavior` from an unfamiliar IP. What three AWS telemetry sources do you correlate?",
              hint: "CloudTrail control-plane calls + VPC Flow Logs egress + EKS Audit / OS logs.",
              a: "1) **CloudTrail** (`LookupEvents` for `AssumeRole`, `AttachRolePolicy`, `CreateAccessKey`, `StopLogging`), 2) **VPC Flow Logs** (looking for `ACCEPT` egress spikes / C2 connections from the compromised workload), and 3) **EKS Audit Logs / OS process logs** to see which Pod/container made the call.",
            },
            {
              q: "How do you prevent anyone in an entire AWS Organization from EVER accidentally making an S3 bucket public?",
              hint: "Account-level S3 Block Public Access + Org SCP denying removal.",
              a: "Enable **Account-Level S3 Block Public Access** across all 4 flags (`BlockPublicAcls`, `IgnorePublicAcls`, `BlockPublicPolicy`, `RestrictPublicBuckets`), then attach an **AWS Organizations SCP** explicitly denying `s3:DeleteAccountPublicAccessBlock` and `s3:PutAccountPublicAccessBlock` for non-security-admin roles.",
            },
            {
              q: "What is the **confused-deputy / `pull_request_target`** vulnerability in GitHub Actions?",
              hint: "Fork PR gets write token + repo secrets if you checkout untrusted PR head.",
              a: "`pull_request_target` runs in the base repo context with access to **secrets** and read-write `GITHUB_TOKEN`. Checking out `github.event.pull_request.head.sha` and running `go test` / `npm test` executes attacker-controlled test code with access to your AWS deploy secrets!",
            },
            {
              q: "Why should admin endpoints (`/debug/pprof/`, `/metrics`, `/readyz`) bind to **`127.0.0.1:9090`** instead of your public `:8443` listener?",
              hint: "Information disclosure (goroutines/heap strings/routes) + CPU DoS via unauthenticated 30s profiles.",
              a: "Exposing `/debug/pprof/` publicly leaks live heap memory (potentially sensitive request payloads/tokens), reveals internal packages, and lets attackers trigger expensive 30s CPU/heap profiles causing DoS. Binding it to `127.0.0.1:9090` restricts access strictly to localhost / Prometheus / `kubectl port-forward`.",
            },
            {
              q: "Why is stripping incoming `X-Tenant-ID` and `X-Forwarded-For` headers in edge middleware critical even behind TLS?",
              hint: "TLS encrypts transport—without client cert or trusted LB overwrite, callers can still forge HTTP headers inside TLS.",
              a: "TLS only protects bytes on the wire; a malicious client connecting directly (or through a misconfigured hop) can send `X-Tenant-ID: victim` inside an encrypted HTTPS request! Middleware must `Del` untrusted headers first and populate identity exclusively from the verified `PeerCertificates[0]` SAN URI or verified JWT.",
            },
            {
              q: "In a **5-minute STRIDE threat model** of a multi-tenant Go Gateway on Kubernetes, give 1 concrete threat and mitigation for each letter.",
              hint: "S-T-R-I-D-E mapped directly to mTLS, signed images, audit logs, pprof, rate limit, and RBAC/PSS.",
              a: "**S**poofing: forged `X-Tenant-ID` -> mTLS SAN + strip header. **T**ampering: mutable `:latest` image -> Cosign signed digest + read-only rootfs. **R**epudiation: anonymous tool call -> structured request_id + CloudTrail/audit logs. **I**nfo Disclosure: public `/debug/pprof` or SSRF IMDS -> localhost `:9090` + IMDSv2 `HopLimit=1`. **D**oS: Slowloris/cache stampede -> `ReadHeaderTimeout`, `singleflight`, 32-shard limiter. **E**levation: root Pod / static AWS key -> PSS `restricted`, IRSA, and Mutating/Validating Webhook.",
            },
            {
              q: "What is **drift detection** in Terraform, and why does out-of-band console clicking break cloud security?",
              hint: "Hotfixes made in AWS Console silently bypass PR review, checkov, and future `terraform apply` overwrites.",
              a: "Console hotfixes create **state drift**—either introducing unreviewed public SGs/IAM policies, or getting silently reverted on the next `terraform apply`. Prevent it with read-only console human roles, scheduled `terraform plan -detailed-exitcode` drift checks, and **AWS Config** alerts.",
            },
            {
              q: "Why must CloudTrail logs, VPC Flow Logs, and EKS Audit Logs be shipped into a **central isolated Security Log Archive account**?",
              hint: "Stops an attacker who compromises a workload/admin role in the workload account from calling `StopLogging` or deleting `s3://logs`.",
              a: "If logs live inside the same AWS account that gets compromised, the attacker immediately runs `cloudtrail:DeleteTrail` or purges the S3 bucket to blind incident responders. Streaming logs cross-account into a locked-down Log Archive account (with S3 Object Lock + SCP protecting trails) guarantees forensic integrity.",
            },
            {
              q: "How do you safely handle **DB credentials & API keys** across Local (`Docker`), CI (`GitHub Actions`), and Prod (`EKS/GKE`) with zero `.env` leaks?",
              hint: "Docker secrets/`env_file` (gitignored) -> GitHub OIDC + Env Secrets -> IRSA + External Secrets Operator.",
              a: "Local: `.env` in `.gitignore` + `.dockerignore` and BuildKit `--mount=type=secret`. CI: **GitHub OIDC** (zero long-lived cloud keys) + Protected Environment secrets. Prod K8s: **IRSA / EKS Pod Identity** for AWS APIs and **AWS Secrets Manager + External Secrets Operator** with KMS encryption at rest.",
            },
          ],
        },
      ],
    },
  ],
};
