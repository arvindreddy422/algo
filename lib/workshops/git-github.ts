import type { WorkshopDeck } from "./types";

export const gitGithubWorkshop: WorkshopDeck = {
  slug: "git-github",
  eyebrow: "Live Workshop · 2-Player Interactive Deck",
  title: "Git & GitHub Live Workshop: Team Repo to Disaster Recovery",
  subtitle:
    "Teach Git & GitHub hands-on with a tiny shared project (`team-notes-api`). You (Host) and your friend (Collaborator) run live commits, PRs, intentional merge conflicts, rebases, cherry-picks, reverts, reflog rescues, and bisect bug hunts.",
  accent: "orange",
  starterProject: {
    name: "team-notes-api",
    summary:
      "A tiny 4-file FastAPI project you and your friend both clone and edit live. Small enough to type in 60 seconds, real enough to trigger every Git/GitHub conflict and later containerize in the Docker workshop.",
    files: [
      { path: "app.py", role: "FastAPI routes (/notes, /health)" },
      { path: "config.json", role: "Shared timeout & env settings (conflict target!)" },
      { path: "requirements.txt", role: "fastapi, uvicorn, pytest" },
      { path: "README.md", role: "Setup & team rules" },
    ],
  },
  relatedLinks: [
    { href: "/workshops/docker", label: "Next Workshop: Docker & Compose Live Lab" },
    { href: "/git", label: "Git Learning Guide" },
    { href: "/interview/git", label: "Git 60-Q&A Interview Bank" },
  ],
  slides: [
    {
      id: "setup-repo",
      part: "Part 1 · Setup & Hygiene",
      title: "Initialize the Project, Guardrails & Collaborator Setup",
      subtitle: "Create `team-notes-api`, commit `.gitignore` + `.gitattributes` BEFORE code, push `main`, and invite your friend.",
      duration: "8 min",
      why: "Prevents tracked `.env` leaks, Windows/macOS line-ending noise, and authentication errors on day 1.",
      speakerNotes:
        "Show the Three Trees first: Working Dir -> Index -> Local Repo -> Remote. Emphasize setting `merge.conflictStyle zdiff3` and `pull.rebase true` once so conflicts later make sense.",
      blocks: [
        {
          type: "twoPlayer",
          scenario: "Host creates repo & pushes main; Friend configures Git & clones",
          hostTitle: "You (Host / Repo Owner)",
          hostSteps: [
            {
              label: "Create project files & initialize Git on `main`",
              lang: "bash",
              code: `mkdir team-notes-api && cd team-notes-api
git init -b main

cat <<'EOF' > config.json
{
  "app_name": "team-notes-api",
  "timeout_ms": 1000,
  "max_notes": 50
}
EOF

cat <<'EOF' > app.py
from fastapi import FastAPI
import json

app = FastAPI()
notes = []

@app.get("/notes")
def list_notes():
    return {"notes": notes}
EOF`,
            },
            {
              label: "Add `.gitignore` + `.gitattributes` first, commit & push to GitHub",
              lang: "bash",
              code: `printf ".env\\n.venv/\\n__pycache__/\\n" > .gitignore
printf "* text=auto eol=lf\\n" > .gitattributes

git add .gitignore .gitattributes app.py config.json
git commit -m "chore: bootstrap team-notes-api"
git remote add origin git@github.com:<YOU>/team-notes-api.git
git push -u origin main`,
              note: "Now on GitHub: **Settings -> Collaborators** (invite Friend) and **Rulesets/Branches -> Protect `main`** (require PR + 1 approval).",
            },
          ],
          friendTitle: "Friend (Collaborator)",
          friendSteps: [
            {
              label: "Verify SSH auth & set recommended Git defaults once",
              lang: "bash",
              code: `ssh -T git@github.com
git config --global user.name "Friend Name"
git config --global user.email "friend@example.com"
git config --global pull.rebase true
git config --global fetch.prune true
git config --global merge.conflictStyle zdiff3
git config --global rerere.enabled true`,
            },
            {
              label: "Clone the shared repo",
              lang: "bash",
              code: `git clone git@github.com:<YOU>/team-notes-api.git
cd team-notes-api
git log --oneline`,
            },
          ],
        },
        {
          type: "callout",
          tone: "trap",
          title: "Live Mistake Demo: Adding `.env` to `.gitignore` AFTER it was committed",
          text: "If someone already pushed `.env`, adding `.env` to `.gitignore` does NOTHING—Git keeps tracking it. Fix without deleting your local file: `git rm --cached .env && git commit -m \"Stop tracking .env\"` (and rotate the secret!).",
        },
      ],
      interviewCheck: {
        q: "What is the difference between `git fetch` and `git pull`, and why enable `fetch.prune`?",
        a: "`git fetch` updates `origin/*` remote-tracking refs without touching your working tree or local branches. `git pull` runs `fetch` + `merge` (or `rebase` if `pull.rebase=true`). `fetch.prune` deletes stale local `origin/<branch>` refs once PR branches are deleted on GitHub.",
      },
    },
    {
      id: "three-trees-add-p",
      part: "Part 2 · Daily Loop",
      title: "The Three Trees & Surgical Commits (`git add -p`)",
      subtitle: "Stop running `git add .` blindly—stage only the exact hunks that belong in one logical commit.",
      duration: "6 min",
      why: "Seniors review diffs line-by-line; clean small commits make PR reviews fast and `git bisect` accurate.",
      speakerNotes:
        "Make two changes in `app.py` right in front of your friends: one real endpoint (`POST /notes`) and one sloppy `print('DEBUG token=123')`. Then use `git add -p` to stage ONLY the endpoint!",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Live Demo: Edit 2 Things, Commit Only 1",
          caption: "Inspect Working vs. Index (`git diff`) and Index vs. `HEAD` (`git diff --staged`).",
          code: `# 1. Switch to a feature branch first (never commit directly on main!)
git switch -c feat/create-note

# 2. Add a debug print at top of app.py AND add POST /notes at bottom
# 3. Stage interactively: y = stage hunk, n = skip debug print, s = split hunk
git add -p app.py

# 4. Verify exact bytes about to be committed vs what stays unstaged:
git diff --staged
git diff                  # Debug print is still unstaged!
git commit -m "feat: add POST /notes endpoint"
git restore app.py        # Discard leftover debug print cleanly`,
          expectedOutput: `(1/2) Stage this hunk [y,n,q,a,d,j,J,g,/,e,?]? n   # skip DEBUG print!
(2/2) Stage this hunk [y,n,q,a,d,e,?]? y            # stage POST /notes`,
        },
        {
          type: "table",
          caption: "Three Trees Diff Cheat Map",
          headers: ["Command", "What It Compares", "When to Run"],
          rows: [
            ["`git diff`", "Working Dir vs. Staging Index", "See what you haven't staged yet"],
            ["`git diff --staged`", "Staging Index vs. `HEAD`", "Final review right before `git commit`"],
            ["`git diff main...HEAD`", "Merge-base with `main` vs. `HEAD`", "See exact PR diff of your branch"],
          ],
        },
      ],
      interviewCheck: {
        q: "If you edit `app.py`, run `git add app.py`, edit `app.py` again, and run `git commit`, what gets committed?",
        a: "Only the **first** snapshot captured in the Staging Index at `git add` time is committed; the second edit stays unstaged in the Working Directory.",
      },
    },
    {
      id: "pr-review-loop",
      part: "Part 3 · GitHub Collaboration",
      title: "Branching, Opening a PR & Code Review Loop",
      subtitle: "Push a feature branch, request your friend as reviewer, address feedback, and merge via GitHub.",
      duration: "8 min",
      why: "95% of daily engineering work happens inside the branch -> PR -> review -> update -> merge loop.",
      speakerNotes:
        "Show GitHub UI live: Draft PR vs Ready for review, inline line comments, resolving conversations, and choosing Squash-and-merge vs Merge commit.",
      blocks: [
        {
          type: "twoPlayer",
          scenario: "Host opens PR #1; Friend reviews and requests a change",
          hostTitle: "You (PR Author)",
          hostSteps: [
            {
              label: "Push feature branch & open PR on GitHub",
              lang: "bash",
              code: `git push -u origin feat/create-note
# Open GitHub -> Compare & pull request -> Assign Friend as Reviewer`,
            },
            {
              label: "Address Friend's review comment & push update",
              lang: "bash",
              code: `# Say Friend asks: "reject empty note text with HTTP 400"
git add -p app.py
git commit -m "fix: validate non-empty note text"
git push`,
            },
          ],
          friendTitle: "Friend (Reviewer)",
          friendSteps: [
            {
              label: "Review PR locally if needed (without losing your own branch)",
              lang: "bash",
              code: `git fetch origin
git switch -c review-pr1 origin/feat/create-note
pytest`,
              note: "Or use GitHub PR **Files changed** tab -> click `+` on a line -> **Request changes** / **Approve**.",
            },
            {
              label: "After Host merges PR #1 on GitHub, sync your local `main`",
              lang: "bash",
              code: `git switch main
git pull --prune
git branch -d review-pr1`,
            },
          ],
        },
        {
          type: "table",
          caption: "GitHub PR Merge Button Options (What Teams Pick)",
          headers: ["Strategy", "Result on `main`", "Best For"],
          rows: [
            ["**Squash and merge**", "Collapses all PR commits into 1 clean commit", "Most product teams (keeps `main` clean even if PR had `wip` commits)"],
            ["**Create a merge commit** (`--no-ff`)", "Preserves branch commits + 2-parent merge commit", "Teams wanting full per-commit history grouped by PR"],
            ["**Rebase and merge**", "Replays each PR commit linearly onto `main` (new SHAs)", "Teams enforcing strict linear history with small atomic commits"],
          ],
        },
      ],
    },
    {
      id: "live-conflict-lab",
      part: "Part 4 · Live Conflict Lab",
      title: "Intentional Merge Conflict Lab (2-Player Collision)",
      subtitle: "You and your friend edit the exact same line in `config.json`, merge one PR first, and resolve the conflict live.",
      duration: "10 min",
      why: "Junior devs freeze when `CONFLICT (content)` appears. Learning to read `zdiff3` 3-way markers removes all fear.",
      speakerNotes:
        "Make sure BOTH you and your friend create your branches from the SAME `main` commit before either merges! That guarantees a real line-level collision.",
      blocks: [
        {
          type: "twoPlayer",
          scenario: "Both edit line 3 (`timeout_ms`) of `config.json`; Friend merges first",
          hostTitle: "You (`feat/timeout-3000`)",
          hostSteps: [
            {
              label: "Branch from current `main` and set `timeout_ms` to `3000`",
              lang: "bash",
              code: `git switch main && git pull
git switch -c feat/timeout-3000
# Edit config.json: change "timeout_ms": 1000 -> "timeout_ms": 3000
git add config.json && git commit -m "chore: raise timeout to 3000ms"
git push -u origin feat/timeout-3000`,
            },
            {
              label: "WAIT for Friend to merge PR first, then merge `origin/main` into yours!",
              lang: "bash",
              code: `git fetch origin
git merge origin/main   # BOOM: CONFLICT (content) in config.json!`,
            },
          ],
          friendTitle: "Friend (`feat/timeout-5000`)",
          friendSteps: [
            {
              label: "Branch from the SAME `main` commit and set `timeout_ms` to `5000`",
              lang: "bash",
              code: `git switch main && git pull
git switch -c feat/timeout-5000
# Edit config.json: change "timeout_ms": 1000 -> "timeout_ms": 5000
git add config.json && git commit -m "chore: raise timeout to 5000ms"
git push -u origin feat/timeout-5000`,
            },
            {
              label: "Merge Friend's PR on GitHub FIRST!",
              lang: "bash",
              code: `# Click Merge PR on GitHub -> main now has timeout_ms: 5000`,
              note: "Now watch Host's PR show **This branch has conflicts that must be resolved**!",
            },
          ],
        },
        {
          type: "code",
          lang: "plaintext",
          label: "TEXT · Reading zdiff3 Markers & Finishing the Resolution",
          caption: "Because you set `merge.conflictStyle zdiff3`, Git shows the common ancestor (`|||||||`) so you see what BOTH sides changed.",
          code: `<<<<<<< HEAD
  "timeout_ms": 3000,
||||||| parent of ... (common ancestor!)
  "timeout_ms": 1000,
=======
  "timeout_ms": 5000,
>>>>>>> origin/main

# Decide together (say 5000), delete all 4 marker lines, then verify & commit:
git diff --check          # Fails if you forgot any <<< or >>> marker!
git add config.json
git commit                # Or: git rebase --continue (if rebasing)
git push`,
        },
      ],
      interviewCheck: {
        q: "Why do `git checkout --ours` and `--theirs` mean the OPPOSITE during `git rebase` compared to `git merge`?",
        a: "In `merge`, `HEAD` is your branch (`--ours`) and incoming is `--theirs`. In `rebase origin/main`, Git checks out `origin/main` as `HEAD` (`--ours`!) and replays your commits one by one (`--theirs`!).",
      },
    },
    {
      id: "rebase-autosquash-lease",
      part: "Part 5 · Clean History",
      title: "Interactive Rebase (`--autosquash`) & `--force-with-lease`",
      subtitle: "Clean up messy PR commits before merge, and see how `--force-with-lease` saves a teammate's work.",
      duration: "8 min",
      why: "Teams using `Rebase and merge` expect clean atomic PR commits—and `--force` vs `--force-with-lease` is a top interview question.",
      speakerNotes:
        "Show the `--fixup` + `--autosquash` trick first. Then ask your friend to push 1 commit onto your shared feature branch while you rebase locally—demonstrating `--force-with-lease` rejecting your push instead of wiping theirs!",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Fixup + Autosquash Workflow",
          caption: "Fold PR review fixes straight into the original commit with zero manual editor reordering.",
          code: `git log --oneline -5
# Suppose commit a1b2c3d was "feat: add POST /notes"
git add -p app.py
git commit --fixup a1b2c3d

# Auto-reorder & fold fixup! into a1b2c3d, rebased onto latest origin/main:
git fetch origin
GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main`,
        },
        {
          type: "twoPlayer",
          scenario: "Why `--force-with-lease` beats `--force` on a shared branch",
          hostTitle: "You (Rebased locally)",
          hostSteps: [
            {
              label: "Try `--force-with-lease` AFTER Friend pushed a commit",
              lang: "bash",
              code: `git push --force-with-lease
# REJECTED! (stale info) -> Friend's commit was NOT wiped!
git fetch origin && git rebase origin/feat/shared
git push --force-with-lease`,
            },
          ],
          friendTitle: "Friend (Pushed to same branch)",
          friendSteps: [
            {
              label: "Push a fix to `feat/shared` while Host is rebasing",
              lang: "bash",
              code: `git switch feat/shared
echo "# note" >> README.md
git commit -am "docs: add note" && git push`,
            },
          ],
        },
        {
          type: "callout",
          tone: "rule",
          title: "Golden Rule of Rebasing",
          text: "Rebase **your own unmerged PR branch** freely. **Never** rebase `main` or a branch others are actively committing to without coordinating.",
        },
      ],
    },
    {
      id: "stacked-rebase-onto",
      part: "Part 6 · Daily Job Saver",
      title: "Stacked Branches & `git rebase --onto`",
      subtitle: "When PR #1 gets squash-merged into `main`, rescue PR #2 cleanly without re-resolving PR #1's commits.",
      duration: "6 min",
      why: "Happens constantly when you start Task B off Task A's branch before Task A merges.",
      speakerNotes:
        "Draw this on screen: `main -> feat-a (A1, A2) -> feat-b (B1, B2)`. When `feat-a` squash-merges as `S1` on `main`, naive `git rebase main` tries to replay `A1, A2` again and conflicts. `--onto` surgically transplants ONLY `B1, B2`.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Surgical Transplant with rebase --onto",
          caption: "Syntax: `git rebase --onto <new-base> <old-parent> <branch-to-move>`.",
          code: `# Setup: feat/b was branched off feat/a, and feat/a just squash-merged into main!
git fetch origin

# BAD: git rebase origin/main  -> replays feat/a's old commits and conflicts!
# GOOD: move ONLY commits after feat/a up to feat/b onto origin/main:
git rebase --onto origin/main feat/a feat/b

# Bonus (Git 2.38+): automatically moves stacked branch pointers together:
git rebase --update-refs origin/main`,
        },
      ],
    },
    {
      id: "cherry-pick-hotfix",
      part: "Part 7 · Releases & Hotfixes",
      title: "Tags & `git cherry-pick`: Backport One Fix to Prod",
      subtitle: "Ship a single urgent bugfix to `release/v1.0` without dragging 5 unfinished features from `main`.",
      duration: "7 min",
      why: "Standard workflow for release branches, mobile apps, and self-hosted versioned software.",
      speakerNotes:
        "Create an annotated tag `v1.0.0` and branch `release/v1.0` from it. Add 2 feature commits + 1 bugfix commit on `main`. Cherry-pick ONLY the bugfix commit SHA onto `release/v1.0` and tag `v1.0.1`.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Tag Release + Cherry-Pick Hotfix",
          caption: "Prefer annotated tags (`-a`) for releases so tagger, date, and release message are stored as a Git object.",
          code: `# 1. Cut v1.0.0 release branch from main
git switch main
git tag -a v1.0.0 -m "Release 1.0.0"
git switch -c release/v1.0 v1.0.0
git push origin release/v1.0 v1.0.0

# 2. Meanwhile on main: 2 features + 1 bugfix (say SHA f9e8d7c) arrive
# 3. Backport ONLY the bugfix onto release/v1.0:
git switch release/v1.0
git cherry-pick f9e8d7c
git tag -a v1.0.1 -m "Hotfix empty title crash"
git push origin release/v1.0 v1.0.1`,
        },
      ],
      interviewCheck: {
        q: "What happens if you `cherry-pick` a commit onto `release`, and weeks later merge `main` into `release`?",
        a: "Cherry-picking creates a **new SHA** with the same patch. Later merging `main` sees two distinct commits touching the same lines—if neighboring lines changed in between, you can hit redundant conflicts.",
      },
    },
    {
      id: "undo-reset-revert",
      part: "Part 8 · Undo Matrix",
      title: "Undo Mistakes: `restore`, `reset`, and `revert`",
      subtitle: "Pick the exact right command depending on whether the mistake is unstaged, staged, local, or already pushed.",
      duration: "8 min",
      why: "Every backend interview asks `reset --soft` vs `--mixed` vs `--hard` and `reset` vs `revert`.",
      speakerNotes:
        "Highlight the bright red line: **Already pushed to `main`? Use `git revert`. Local-only? Use `git reset`.** Demo the famous `revert -m 1` merge-revert trap!",
      blocks: [
        {
          type: "table",
          caption: "Undo Decision Table",
          headers: ["Mistake", "Command", "What Happens to Files & History"],
          rows: [
            ["Unstage `app.py` (keep edits)", "`git restore --staged app.py`", "Moves out of Index back to Working Dir"],
            ["Discard edits in `app.py`", "`git restore app.py`", "Overwrites Working Dir from Index (**cannot undo!**)"],
            ["Redo last commit message / add file", "`git commit --amend`", "Replaces last local commit with new SHA"],
            ["Undo commit, keep files **staged**", "`git reset --soft HEAD~1`", "Moves branch back; Index + Working intact"],
            ["Undo commit, keep files **unstaged**", "`git reset HEAD~1` (`--mixed`)", "Moves branch back; clears Index; Working intact"],
            ["Undo commit & **wipe edits**", "`git reset --hard HEAD~1`", "Resets branch, Index, and Working Dir"],
            ["Undo a **pushed** commit on `main`", "`git revert <sha>`", "Appends new inverse commit (safe for teammates)"],
          ],
        },
        {
          type: "callout",
          tone: "trap",
          title: "Tricky Interview Trap: Reverting a Merge Commit (`-m 1`)",
          text: "Reverting a merge commit requires `git revert -m 1 <merge-sha>` (keep parent #1 = `main`). **Watch out:** if you later fix the bug on the feature branch and re-merge it into `main`, the old commits are ALREADY ancestors of `main`—so their reverted changes stay deleted unless you revert the revert (`git revert <revert-sha>`) first!",
        },
      ],
    },
    {
      id: "reflog-rescue",
      part: "Part 9 · Disaster Recovery",
      title: "Live Rescue: `git reflog` After `reset --hard`",
      subtitle: "Intentionally wipe 2 commits with `reset --hard`—then bring them back in 15 seconds with `reflog`.",
      duration: "6 min",
      why: "Knowing `reflog` turns scary Git mistakes into a 10-second non-event.",
      speakerNotes:
        "Have your friend watch `git log --oneline` disappear after `git reset --hard HEAD~2`, then run `git reflog` to prove Git keeps every local `HEAD` snapshot for ~90 days.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Break It on Purpose -> Rescue with Reflog",
          caption: "Works for `reset --hard`, botched `rebase -i`, deleted unmerged branches (`branch -D`), and bad `--amend`s.",
          code: `# 1. Oops! Wipe last 2 local commits by mistake:
git reset --hard HEAD~2
git log --oneline -5          # They look GONE!

# 2. Check Git's local black-box flight recorder (~90 days retention):
git reflog -n 10

# 3. Recover cleanly onto a branch or reset back:
git switch -c rescued-work HEAD@{1}
# Or undo a bad git commit --amend:
git reset --soft HEAD@{1}`,
          expectedOutput: `9a1b2c3 HEAD@{0}: reset: moving to HEAD~2
4f5e6d7 HEAD@{1}: commit: feat: add note search   <-- RIGHT HERE!
1c2d3e4 HEAD@{2}: commit: feat: add note tags`,
        },
      ],
    },
    {
      id: "stash-worktree",
      part: "Part 10 · Context Switching",
      title: "Interruptions: `git stash` vs. `git worktree`",
      subtitle: "Your friend pings 'Urgent bug on `main`!' while you have 6 uncommitted files—how to switch cleanly.",
      duration: "6 min",
      why: "`git worktree` is a massive daily productivity upgrade that most developers never learn.",
      speakerNotes:
        "Show `stash push -u -m` first (and warn that `stash pop` leaves the stash behind if it hits a conflict!). Then show `git worktree add` so they never have to stop their dev server or clear caches again.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Two Ways to Handle Urgent Interruptions",
          caption: "Use `stash` for quick pauses; use `worktree` to keep two branches open side-by-side.",
          code: `# Option A: Quick stash (include untracked files with -u, name it with -m)
git stash push -u -m "wip search filter"
git switch main
# ... fix urgent bug ...
git switch feat/search
git stash pop                 # NOTE: if conflict occurs, stash is NOT auto-dropped!

# Option B: Parallel folder via worktree (keeps WIP, IDE, and build cache untouched!)
git worktree add ../notes-hotfix main
cd ../notes-hotfix            # Fix & push hotfix from here
cd ../team-notes-api
git worktree remove ../notes-hotfix`,
        },
      ],
    },
    {
      id: "bisect-forensics",
      part: "Part 11 · Forensics",
      title: "Bug Hunting: `git bisect`, Pickaxe (`-S`) & `blame`",
      subtitle: "Plant a silent regression 8 commits deep and let `git bisect run pytest` find the culprit automatically.",
      duration: "7 min",
      why: "Finds breaking commits in `O(log N)` (~10 checks for 1,000 commits) instead of reading diffs by hand.",
      speakerNotes:
        "Show `git log -S` (pickaxe) to find when a specific string was added/deleted, and run `git bisect run pytest` live.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Automated Bisect & History Search",
          caption: "Exit `0` = good commit, non-zero = bad commit, `125` = skip unbuildable commit.",
          code: `# 1. Automated binary search over commits between v1.0.0 (good) and HEAD (bad):
git bisect start HEAD v1.0.0
git bisect run pytest -q
# Prints: "<sha> is the first bad commit"!
git bisect reset              # Always reset when done!

# 2. Forensics tools you will use weekly:
git log -S "timeout_ms" -p    # Pickaxe: commits where count of "timeout_ms" changed
git log -L :list_notes:app.py # Full history of ONE function across line shifts
git blame -w -C app.py        # Ignore whitespace & detect lines moved from other files`,
        },
      ],
    },
    {
      id: "secrets-internals",
      part: "Part 12 · Security & Internals",
      title: "Leaked Secrets Purge, GitHub Protections & Git Internals",
      subtitle: "What to do if a friend accidentally pushes `.env`, how teams protect `main`, and Git's 4-object DAG.",
      duration: "6 min",
      why: "Separates senior engineers from juniors in both security incidents and systems interviews.",
      speakerNotes:
        "Stress step 1 of any secret leak: **rotate the key FIRST**—deleting the file in a new commit leaves it inside `.git/objects` and GitHub's event log forever!",
      blocks: [
        {
          type: "callout",
          tone: "trap",
          title: "Emergency Playbook: Friend Pushed an API Key to GitHub",
          text: "Running `git rm .env && git commit` does **NOT** erase the secret from Git history!",
          items: [
            "**1. Revoke / rotate the key immediately** (assume bots scraped it within seconds of `git push`).",
            "**2. Purge history** locally with `git filter-repo --path .env --invert-paths` and `git push --force --all`.",
            "**3. Enable GitHub Push Protection & Gitleaks CI** so future commits containing tokens are blocked before push.",
          ],
        },
        {
          type: "ul",
          items: [
            "**4 Git Objects (`.git/objects`)**: `blob` (file bytes), `tree` (directory map), `commit` (tree + parent(s) + author/committer + msg), `tag` (annotated release).",
            "**Detached `HEAD`**: Checking out a raw SHA/tag puts `HEAD` directly on a commit instead of `refs/heads/<branch>`—run `git switch -c my-fix` before leaving so commits aren't orphaned.",
            "**SSH Commit Signing**: Set `git config --global gpg.format ssh` + `user.signingkey ~/.ssh/id_ed25519.pub` for Verified badges without GPG headaches.",
          ],
        },
      ],
    },
  ],
  templates: [
    {
      id: "gitconfig-template",
      title: "Recommended Team ~/.gitconfig Template",
      filename: "~/.gitconfig",
      category: "Git Config",
      desc: "Copy these battle-tested defaults once per laptop to prevent merge commits on pull, stale remote refs, and unreadable conflict markers.",
      lang: "ini",
      code: `[user]
  name = Your Name
  email = you@example.com
[init]
  defaultBranch = main
[pull]
  rebase = true
[rebase]
  autoStash = true
  updateRefs = true
[fetch]
  prune = true
[merge]
  conflictStyle = zdiff3
[rerere]
  enabled = true
[diff]
  algorithm = histogram
[push]
  autoSetupRemote = true`,
      optionsBreakdown: [
        { key: "pull.rebase = true", meaning: "Replays unpushed local commits on top of `origin/main` instead of creating noisy 'Merge branch main' commits." },
        { key: "rebase.autoStash = true", meaning: "Automatically stashes dirty edits before rebase/pull and pops them afterward." },
        { key: "rebase.updateRefs = true", meaning: "Automatically updates stacked local branch pointers during interactive rebases." },
        { key: "fetch.prune = true", meaning: "Removes dead `origin/*` tracking refs after PR branches are deleted on GitHub." },
        { key: "merge.conflictStyle = zdiff3", meaning: "Shows the common ancestor (`|||||||`) inside conflicts so you see what each side changed." },
        { key: "rerere.enabled = true", meaning: "Remembers how you resolved a conflict and auto-applies it if the same conflict recurs." },
        { key: "push.autoSetupRemote = true", meaning: "`git push` on a new branch sets upstream tracking automatically (no `-u origin branch` needed!)." },
      ],
    },
    {
      id: "gitignore-template",
      title: "Universal Backend .gitignore (Python / Go / Node)",
      filename: ".gitignore",
      category: "Git Config",
      desc: "Commit `.gitignore` in the very first commit so secrets, virtualenvs, and OS junk never enter history.",
      lang: "plaintext",
      code: `# Secrets & local env
.env
.env.*
!.env.example
*.pem
*.key

# Python
.venv/
__pycache__/
*.py[cod]
.pytest_cache/
.ruff_cache/

# Go / Binaries
bin/
dist/
coverage.out

# Node & OS
node_modules/
.DS_Store
Thumbs.db`,
    },
    {
      id: "pr-template",
      title: "GitHub Pull Request Template & CODEOWNERS",
      filename: ".github/PULL_REQUEST_TEMPLATE.md",
      category: "GitHub PR / CI",
      desc: "Standardize PR descriptions and automatically assign reviewers on critical paths like migrations or workflows.",
      lang: "plaintext",
      code: `## What changed
- 

## Why
- 

## How verified
- [ ] Unit/integration tests pass locally
- [ ] No secrets or debug logs left behind

---
# Save below as .github/CODEOWNERS:
# *                 @backend-team
# /.github/         @platform-team
# /migrations/      @db-owners`,
    },
  ],
};
