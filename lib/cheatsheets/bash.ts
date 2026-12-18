import type { CommandSheetData } from "@/lib/cheatsheets/command";

export const bashSheet: CommandSheetData = {
  kicker: "Linux & Bash",
  title: "Linux & Bash cheat sheet",
  subtitle: "Essential Linux server debugging (ports, processes, systemd, disks, logs), data-wrangling pipes, safe Bash scripting, and systems interview answers.",
  sections: [
    {
      id: "files",
      title: "Files, search & viewing",
      blurb: "Fast navigation, recursive grep, safe find, and tailing logs in production.",
      rows: [
        { task: "List all files sorted by newest", command: "ls -lah --time-style=long-iso", note: "Or `ls -lht` to put recently modified files at the top." },
        { task: "Jump back to previous directory", command: "cd -" },
        { task: "Create nested directories", command: "mkdir -p a/b/c" },
        { task: "Copy / move / delete directory", command: "cp -a src/ dst/   # mv old new | rm -rf dir/", warn: "`rm -rf` has no undo. Quote variables and inspect paths before running." },
        { task: "Tail live logs with line filter", command: 'tail -F /var/log/app.log | grep --line-buffered "ERROR"', note: "`-F` keeps following even after log rotation." },
        { task: "Page a large file", command: "less -S +G app.log", note: "`+G` jumps to end, `-S` avoids line wrapping, `/` searches forward, `?` backward." },
        {
          task: "Recursive grep skipping build dirs",
          command: 'grep -RIn --exclude-dir={node_modules,.git,dist} "timeout" .',
          note: "`-R` recurses, `-I` skips binary files, `-n` prints line numbers.",
          asked: true,
        },
        {
          task: "Find large or recent files",
          command: 'find /var/log -type f -size +100M -mtime -7',
          note: "Quote globs like `-name \"*.log\"` so the shell does not expand them before `find` sees them.",
          asked: true,
        },
        { task: "Resolve executable path / builtin", command: "command -v python3 && type -a python3" },
      ],
    },
    {
      id: "pipes",
      title: "Pipes, redirects & text wrangling",
      blurb: "Combine small Unix tools (`awk`, `sort`, `uniq`, `jq`, `xargs`, `tee`) to inspect logs and APIs in seconds.",
      rows: [
        { task: "Send stdout and stderr to a file", command: "cmd > all.log 2>&1", note: "Order matters: `> file` opens the file as fd 1, then `2>&1` points fd 2 at fd 1.", asked: true },
        { task: "See output AND save to log", command: "cmd 2>&1 | tee run.log" },
        { task: "Chain on success / failure", command: "cmd1 && cmd2   # or: cmd1 || fallback", asked: true },
        { task: "Top-10 most frequent errors / IPs", command: "sort access.log | uniq -c | sort -nr | head -n 10", asked: true },
        { task: "Filter & aggregate columns with awk", command: "awk '$9 >= 500 {c[$7]++} END {for (k in c) print c[k], k}' access.log", note: "Prints 5xx counts per URL path from an Nginx/access log." },
        { task: "Replace text in place safely", command: "sed -i.bak 's/old/new/g' config.conf" },
        { task: "Parallel safe xargs with NUL delimiter", command: "find . -name '*.log' -print0 | xargs -0 -P 4 gzip", note: "`-print0` + `-0` handles spaces and newlines in filenames safely." },
        { task: "Query JSON logs / API responses", command: "curl -fsS https://api.example.com/health | jq '{status, db: .checks.db}'" },
      ],
      patterns: [
        {
          title: "One-liner log triage pipeline",
          why: "Extract 5xx endpoints from compressed or live logs, count occurrences, and print the worst offenders first.",
          code: `awk '$9 ~ /^5/ {print $7}' /var/log/nginx/access.log \\
  | sort | uniq -c | sort -nr | head -n 15`,
        },
      ],
    },
    {
      id: "permissions",
      title: "Permissions, users & links",
      blurb: "Mode bits (`r=4, w=2, x=1`), ownership, and symlinks vs. hard links.",
      rows: [
        { task: "Inspect permissions, owner & link count", command: "ls -la file", asked: true },
        { task: "Standard file / executable script modes", command: "chmod 644 config.yaml && chmod 755 deploy.sh", note: "Directories require `+x` to `cd` into or traverse.", asked: true },
        { task: "Lock down private SSH key", command: "chmod 600 ~/.ssh/id_ed25519", note: "SSH rejects keys readable by group or others." },
        { task: "Change owner and group recursively", command: "sudo chown -R appuser:appgroup /var/lib/app" },
        {
          task: "Create symbolic link vs hard link",
          command: "ln -s /opt/releases/v2 /opt/current   # ln file1 file2 for hard link",
          note: "Symlinks store a path (can cross filesystems, can dangle). Hard links point to the same inode.",
          asked: true,
        },
      ],
    },
    {
      id: "processes",
      title: "Processes, CPU, RAM & disk",
      blurb: "Find what is eating CPU, RAM, file descriptors, or disk space on a live Linux host.",
      rows: [
        { task: "Top memory / CPU processes", command: "ps aux --sort=-%mem | head -n 15   # or --sort=-%cpu", asked: true },
        { task: "Real memory headroom", command: "free -h", note: "Read `available` (not `free`), because Linux caches disk pages in `buff/cache` and reclaims them on demand.", asked: true },
        { task: "CPU count & load average", command: "nproc && uptime", note: "Compare 1/5/15-min load averages against `nproc` core count." },
        { task: "Live CPU, memory & I/O wait", command: "vmstat 1 5   # or: iostat -xz 1" },
        { task: "Find PID & inspect open files / FDs", command: "pgrep -af postgres && ls -l /proc/<pid>/fd | wc -l", note: "Compare against `cat /proc/<pid>/limits` (`Max open files`) when hitting `EMFILE`." },
        { task: "Trace failing syscalls of a process", command: "strace -f -e trace=network,file -p <pid>", note: "Shows exact `connect`, `openat`, `EACCES`, or `ENOENT` calls at runtime." },
        { task: "Graceful stop vs force kill", command: "kill -TERM <pid>   # wait, then kill -9 <pid> only if stuck", warn: "`SIGKILL` (`-9`) cannot be caught, skipping DB/socket cleanup and temp file removal.", asked: true },
        { task: "Disk space AND inode usage", command: "df -h && df -ih", note: "Zero free inodes causes `No space left on device` even when `df -h` shows free GBs.", asked: true },
        { task: "Find deleted files still holding disk", command: "sudo lsof +L1", note: "A deleted log file stays allocated until the process holding its fd closes or restarts.", asked: true },
        { task: "Directory size breakdown", command: "du -xh --max-depth=1 /var | sort -h" },
      ],
    },
    {
      id: "networking",
      title: "Networking, ports & systemd",
      blurb: "Check listening sockets, DNS, HTTP latency, SSH tunnels, and systemd service logs.",
      rows: [
        { task: "See listening TCP/UDP ports and PIDs", command: "sudo ss -tulpn", note: "Modern fast replacement for `netstat -tulpn`.", asked: true },
        { task: "See who holds a specific port", command: "sudo lsof -i :8080" },
        { task: "Test raw TCP port connectivity", command: "nc -zv db.internal 5432" },
        { task: "Resolve DNS through OS resolver", command: "getent hosts api.internal && dig +short example.com" },
        { task: "Curl timing & status check", command: "curl -fsSL -o /dev/null -w 'code=%{http_code} total=%{time_total}s\\n' https://example.com" },
        { task: "SSH local port forward to private DB", command: "ssh -N -L 5432:127.0.0.1:5432 bastion-host", note: "Connect locally to `localhost:5432` securely without exposing Postgres publicly." },
        { task: "Sync directory incrementally over SSH", command: "rsync -avz --progress src/ user@host:/srv/app/" },
        { task: "Service status & recent error logs", command: "systemctl status api.service && journalctl -u api.service --since '15 min ago' -p err", asked: true },
        { task: "Follow systemd logs live", command: "journalctl -u api.service -f" },
      ],
    },
    {
      id: "script",
      title: "Safe Bash scripting",
      blurb: "Strict mode, quoting, safe NUL-delimited loops, and cleanup traps.",
      rows: [
        { task: "Export env var for children / one command", command: "export APP_ENV=prod   # or: APP_ENV=prod ./run.sh" },
        { task: "Default or fail on missing arg", command: 'port="${1:-8080}"   # fail: file="${1:?usage: $0 <file>}"' },
        { task: "Print safely (never echo raw vars)", command: 'printf \'%s\\n\' "$val"', note: "`echo` interprets flags like `-n` or `-e` if `$val` starts with a dash.", asked: true },
        { task: "Exit code of last command", command: "echo $?", note: "With `set -o pipefail`, a pipeline returns the rightmost non-zero status.", asked: true },
        { task: "Preserve spaces across all args", command: '"$@"', note: "Never use `$*` or unquoted `$@` when forwarding arguments.", asked: true },
        { task: "Command substitution", command: 'commit="$(git rev-parse --short HEAD)"' },
      ],
      patterns: [
        {
          title: "Production Bash script template",
          why: "`set -euo pipefail` catches silent failures; `trap cleanup EXIT` removes temp files even on Ctrl+C or error; `< <(find ... -print0)` avoids both word-splitting and the pipe subshell variable-scope trap.",
          code: `#!/usr/bin/env bash
set -euo pipefail

target_dir="\${1:?usage: $0 <directory>}"
tmpdir="$(mktemp -d)"

cleanup() {
  rm -rf "$tmpdir"
}
trap cleanup EXIT

if [[ ! -d "$target_dir" ]]; then
  printf 'error: %s is not a directory\\n' "$target_dir" >&2
  exit 1
fi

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
      id: "keys",
      title: "Terminal shortcuts",
      blurb: "High-leverage readline shortcuts and job control.",
      rows: [
        { task: "Reverse-search command history", command: "Ctrl+R", note: "Press `Ctrl+R` repeatedly to cycle older matches." },
        { task: "Start / end of line & delete word", command: "Ctrl+A / Ctrl+E / Ctrl+W" },
        { task: "Interrupt vs suspend job", command: "Ctrl+C (SIGINT) / Ctrl+Z (SIGTSTP → bg or fg)" },
        { task: "Run detached session across SSH drops", command: "tmux new -s ops   # or: nohup ./job.sh > job.log 2>&1 &" },
      ],
    },
    {
      id: "interview",
      title: "Interview answers",
      blurb: "Core Linux OS, process, storage, and Bash questions asked in backend and SRE loops.",
      answers: [
        {
          q: "df -h shows 40% free disk, yet writes fail with 'No space left on device'. Why?",
          a: "Two classic causes: (1) **Inode exhaustion** (`df -ih` shows `IUse%` at 100%, usually from millions of tiny cache/session files). (2) **Deleted open files**: a log file was `rm`'d while a running daemon still holds an open file descriptor (`sudo lsof +L1`). Disk blocks are reclaimed only when the process closes the fd or restarts (use `truncate -s 0` instead of `rm` on live logs).",
        },
        {
          q: "Why does free -h show very low 'free' RAM on a healthy Linux server?",
          a: "Linux uses unused physical RAM as the **page cache** (`buff/cache`) to speed up disk reads and writes. That memory is immediately reclaimed when applications allocate memory, so look at the **`available`** column—not `free`—to know if the machine is actually under memory pressure.",
        },
        {
          q: "What is a zombie process, and why doesn't kill -9 remove it?",
          a: "A zombie (`Z` state in `ps`) is a process that has already exited, leaving only its exit-status entry in the kernel process table until its parent calls `wait()`/`waitpid()`. You cannot kill what is already dead; fix or `SIGTERM` the parent (or reparent to PID 1, which reaps orphans).",
        },
        {
          q: "What does Linux load average measure?",
          a: "The exponentially damped 1-, 5-, and 15-minute average count of processes that are either **runnable** (using or waiting for CPU) or in **uninterruptible sleep (`D` state)**—typically waiting on disk or NFS I/O. A load of `8.0` is saturated on a 4-core machine and comfortable on a 16-core machine.",
        },
        {
          q: "What is the difference between SIGTERM, SIGKILL, and SIGHUP?",
          a: "`SIGTERM` (15) asks the process to shut down gracefully—apps can catch it to drain HTTP requests, flush buffers, and close DB pools. `SIGKILL` (9) terminates immediately in the kernel and cannot be caught or ignored. `SIGHUP` (1) traditionally meant terminal hangup and is commonly used by daemons like Nginx to reload config without dropping connections.",
        },
        {
          q: "Why does `cmd > file 2>&1` work while `cmd 2>&1 > file` leaks errors to the terminal?",
          a: "Redirections evaluate left to right. `> file 2>&1` points stdout (fd 1) to `file`, then points stderr (fd 2) to where fd 1 currently goes (`file`). `2>&1 > file` points fd 2 at the terminal first, then redirects fd 1 to `file`, leaving stderr on the terminal.",
        },
        {
          q: "What goes wrong with unquoted `$var` or `cat file | while read` in Bash?",
          a: "Unquoted `$var` undergoes word splitting (`IFS`) and pathname globbing (`*.log` expands). Always quote expansions (`\"$var\"`). Separately, piping into `while read` runs the loop in a **subshell**, so any variable incremented inside the loop disappears when the loop ends—use `while read ...; do ...; done < file` or `< <(cmd)` instead.",
        },
        {
          q: "What is the difference between a hard link and a symbolic link?",
          a: "`ln -s target link` creates a symlink storing a path string; moving or deleting `target` breaks it, and it can span filesystems. `ln target link` creates a hard link pointing directly to the same **inode**; deleting `target` leaves the data accessible via the remaining link until the link count reaches 0 (and open fds close).",
        },
        {
          q: "How do `set -euo pipefail` and `trap cleanup EXIT` make Bash scripts safer?",
          a: "`-e` exits on non-zero command status, `-u` errors on unset variables instead of expanding to empty string, and `-o pipefail` propagates failures from any stage of a pipe. `trap cleanup EXIT` guarantees temp files or locks are cleaned up on normal exit, error, or signal.",
        },
      ],
    },
  ],
};
