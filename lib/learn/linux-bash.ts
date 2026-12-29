import type { LearnLesson } from "./types";

export const linuxBashLesson: LearnLesson = {
  slug: "linux-bash",
  eyebrow: "Systems & CLI · Learning Guide",
  title: "Linux & Bash: Server Triage, Pipes & Safe Scripting",
  subtitle:
    "Crisp Linux debugging fundamentals—CPU load, page cache vs. available RAM, disk vs. inodes, open file descriptors, sockets, systemd logs, log-wrangling pipes, and production-safe Bash.",
  accent: "emerald",
  readTime: "12 min read",
  objectives: [
    "Diagnose live server issues across **CPU/load**, **RAM (`available` vs `free`)**, **disk/inodes (`df -ih`)**, **deleted open files (`lsof +L1`)**, and **sockets (`ss -tulpn`)**.",
    "Wrangle production logs and JSON APIs fast with `tail -F`, `grep -RIn`, `awk`, `sort | uniq -c`, and `jq`.",
    "Write bug-free Bash scripts with `set -euo pipefail`, `trap cleanup EXIT`, quoted `\"$var\"`, and NUL-safe `< <(find ... -print0)`.",
    "Explain core systems interview traps: zombies, `SIGTERM` vs `SIGKILL`, `> file 2>&1` ordering, and symlinks vs hard links.",
  ],
  heroImage: {
    src: "/images/infra/linux-debug-map.jpg",
    alt: "Linux and Bash Server Debugging & Signal Triage Diagram",
    caption: "Server triage map: CPU/Memory (`available` vs page cache), Disk/Inodes (`lsof +L1`), Network (`ss`/`journalctl`), and Signals/Safe Bash.",
  },
  prev: { href: "/infra", label: "Prev: Infra & Production Craft" },
  next: { href: "/git", label: "Next: Git & Version Control" },
  relatedLinks: [
    { href: "/cheatsheets/bash", label: "Bash Cheat Sheet" },
    { href: "/go-practice/devops-cli-prober", label: "Lab #27: Go DevOps CLI Prober" },
  ],
  sections: [
    {
      id: "processes-disk-ram",
      title: "Processes, CPU, RAM & Disk Triage",
      summary: "Spot what is saturating CPU, memory, file descriptors, or disk blocks/inodes on a Linux host.",
      blocks: [
        {
          type: "table",
          caption: "High-leverage Linux host checks",
          headers: ["Symptom / Check", "Command", "What to Watch"],
          rows: [
            ["Top RAM / CPU processes", "`ps aux --sort=-%mem | head -n 15`", "Swap `--sort=-%cpu` for CPU spikes"],
            ["Real memory headroom", "`free -h`", "Read **`available`**, not `free`—Linux reclaims page cache (`buff/cache`) on demand"],
            ["CPU cores vs load avg", "`nproc && uptime`", "Load includes runnable + `D`-state (uninterruptible disk/NFS I/O) tasks"],
            ["Disk space **and** inodes", "`df -h && df -ih`", "100% `IUse%` triggers `No space left on device` even with free GBs"],
            ["Deleted file holding disk", "`sudo lsof +L1`", "Use `truncate -s 0 app.log` instead of `rm` on live daemon logs"],
            ["File descriptor leaks", "`ls -l /proc/<pid>/fd | wc -l`", "Compare against `cat /proc/<pid>/limits` (`Max open files`) on `EMFILE`"],
            ["Syscall failures live", "`strace -f -e trace=network,file -p <pid>`", "Pinpoints exact `EACCES`, `ENOENT`, or slow `connect` calls"],
          ],
        },
      ],
    },
    {
      id: "networking-logs",
      title: "Networking, Systemd & Log Pipelines",
      summary: "Inspect listening ports, test TCP/HTTP hops, tail rotated logs, and aggregate 5xx offenders in one pipeline.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Sockets, Systemd & Log Wrangling",
          caption: "Essential one-liners for live service debugging and log aggregation.",
          code: `# Listening sockets & owning PIDs (replaces netstat)
sudo ss -tulpn
nc -zv db.internal 5432
curl -fsSL -o /dev/null -w 'code=%{http_code} total=%{time_total}s\\n' https://api.example.com/health

# Systemd service status & recent errors
systemctl status api.service
journalctl -u api.service --since '15 min ago' -p err -f

# Top 5xx URL paths from Nginx access log
awk '$9 ~ /^5/ {print $7}' /var/log/nginx/access.log | sort | uniq -c | sort -nr | head -n 15

# Follow rotated logs live + safe recursive grep
tail -F /var/log/app.log | grep --line-buffered "ERROR"
grep -RIn --exclude-dir={node_modules,.git,dist} "timeout" .`,
        },
      ],
    },
    {
      id: "safe-bash",
      title: "Safe Bash Scripting & Redirection",
      summary: "Eliminate silent pipeline failures, word splitting, and subshell variable loss.",
      blocks: [
        {
          type: "callout",
          tone: "trap",
          title: "Two classic Bash traps",
          text: "1) **`cmd > file 2>&1`** points stdout to `file` and then stderr to stdout (`file`); reversing them (`2>&1 > file`) leaves errors on your terminal! 2) Piping `find | while read` runs the loop in a **subshell**, dropping any counter updates—use process substitution `< <(find ... -print0)` instead.",
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Production Script Template",
          caption: "Strict mode (`-euo pipefail`), cleanup `trap`, quoted variables, and NUL-safe filename handling.",
          code: `#!/usr/bin/env bash
set -euo pipefail

target_dir="\${1:?usage: $0 <directory>}"
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

count=0
while IFS= read -r -d '' file; do
  count=$((count + 1))
  printf 'found: %s\\n' "$file"
done < <(find "$target_dir" -type f -name '*.log' -print0)

printf 'processed %d files\\n' "$count"`,
        },
      ],
    },
    {
      id: "systems-qa",
      title: "Core Linux & Signals Q&A",
      summary: "Crispy answers to the OS questions asked in backend and SRE interviews.",
      blocks: [
        {
          type: "qa",
          q: "What is the difference between SIGTERM, SIGKILL, and SIGHUP?",
          a: "**`SIGTERM` (15)** asks a process to shut down gracefully (apps trap it to drain in-flight HTTP requests and close DB pools). **`SIGKILL` (9)** terminates immediately in the kernel and cannot be caught—risking corrupt state or dropped requests. **`SIGHUP` (1)** is used by daemons (like Nginx) to reload config without dropping connections.",
        },
        {
          type: "qa",
          q: "What is a zombie process, and why doesn't kill -9 remove it?",
          a: "A zombie (`Z` state) is an **already exited** child process whose exit status has not yet been reaped by its parent via `wait()`. You cannot kill what is already dead—fix or `SIGTERM` the parent so PID 1 adopts and reaps the child.",
        },
        {
          type: "qa",
          q: "Symbolic link vs. hard link?",
          a: "`ln -s target link` creates a **symlink** storing a path string (can cross filesystems, breaks if `target` moves). `ln target link` creates a **hard link** pointing to the same **inode** (data survives deleting `target` until all links and open fds close).",
        },
      ],
    },
  ],
};
