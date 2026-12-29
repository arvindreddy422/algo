import type { LearnLesson } from "./types";

export const gitLesson: LearnLesson = {
  slug: "git",
  eyebrow: "Version Control · Learning Guide",
  title: "Git: Three Trees, Rebase & Safe Recovery",
  subtitle:
    "How Git actually models snapshots across the Working Directory, Staging Index, and `.git` DAG—so you can rebase cleanly, undo mistakes without panic, bisect regressions in O(log N), and answer internals questions crisply.",
  accent: "orange",
  readTime: "12 min read",
  objectives: [
    "Master the daily snapshot loop across **Working Dir -> Staging Index -> `HEAD`** using `git add -p` and `git diff --staged`.",
    "Choose cleanly between **merge**, **rebase --autosquash**, and **squash-merge**, and safely use `--force-with-lease`.",
    "Distinguish **`restore`**, **`reset --soft/--mixed/--hard`**, **`revert`**, and **`reflog`** so pushed history stays intact.",
    "Debug history fast with `git bisect`, `git log -S` (pickaxe), `git blame -w`, and `git worktree`.",
  ],
  heroImage: {
    src: "/images/infra/git-mental-model.jpg",
    alt: "Git Mental Model covering the Three Trees, Merge vs Rebase, Reset Modes, and Safe Undo & Rescue",
    caption: "Git mental model: file movement across the Three Trees, linear rebase vs. 2-parent merge, reset modes, and `reflog` recovery.",
  },
  prev: { href: "/linux-bash", label: "Prev: Linux & Bash" },
  next: { href: "/github-actions", label: "Next: GitHub Actions Deep Dive" },
  relatedLinks: [
    { href: "/workshops/git-github", label: "Git & GitHub Live Workshop" },
    { href: "/interview/git", label: "Git Interview Bank" },
    { href: "/cheatsheets/git", label: "Git Cheat Sheet" },
  ],
  sections: [
    {
      id: "three-trees",
      title: "The Three Trees & Daily Loop",
      summary: "Working Directory, Staging Index, and Local Repo (`HEAD`)—plus one-time global defaults that eliminate noisy diffs.",
      blocks: [
        {
          type: "p",
          text: "Git manages three local snapshots simultaneously: your **Working Directory** (disk edits), the **Staging Index** (exact bytes queued for the next commit), and **`HEAD`** (the current commit in `.git`). Reviewing `git diff --staged` before committing catches debug prints and accidental edits before they enter history.",
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Clean Single-Purpose Commit + Recommended Config",
          caption: "Stage only logical hunks with `git add -p`, and configure `zdiff3`, `rerere`, and `pull.rebase` once per machine.",
          code: `# Daily loop
git status -sb
git add -p                      # y/n/s/e per hunk — leave unrelated tweaks unstaged
git diff --staged               # verify exact bytes entering the commit
git commit -m "Fix login redirect on expired session"

# Recommended one-time global config
git config --global init.defaultBranch main
git config --global pull.rebase true
git config --global rebase.autoStash true
git config --global fetch.prune true
git config --global merge.conflictStyle zdiff3   # shows common ancestor in conflicts
git config --global rerere.enabled true          # remembers resolved conflicts
git config --global diff.algorithm histogram`,
        },
      ],
    },
    {
      id: "branches-rebase",
      title: "Branches, Worktrees & Rebase Hygiene",
      summary: "Parallel branches via worktrees, interactive rebase with `--autosquash`, and why `--force-with-lease` beats `--force`.",
      blocks: [
        {
          type: "ul",
          items: [
            "**`git switch -c feat/auth`** creates a branch; **`git switch -`** flips back to your previous branch.",
            "**`git worktree add ../repo-hotfix main`** checks out a second branch in a sibling folder—review PRs or run tests on `main` without stashing WIP or losing build caches.",
            "**Rebase vs. Merge**: **Merge** preserves exact branch topology with a 2-parent commit. **Rebase** replays your unpushed commits onto `origin/main` for a clean linear history—**never** rebase commits teammates already pulled.",
            "**`--force-with-lease`**: Refuses to overwrite the remote branch if someone pushed new commits since your last `fetch`.",
          ],
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · PR Hygiene: Fixup + Autosquash + Safe Force Push",
          caption: "Fold review fixes cleanly into the original commits before merging.",
          code: `git add -p
git commit --fixup <target-sha>
git fetch --prune origin
GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main
git push --force-with-lease`,
        },
      ],
    },
    {
      id: "undo-recovery",
      title: "Undo, Reset vs. Revert & Reflog Rescue",
      summary: "Pick the exact undo tool based on whether the mistake is unstaged, staged, local-only, or already pushed.",
      blocks: [
        {
          type: "table",
          caption: "Choosing the right undo command",
          headers: ["Situation", "Command", "Safety & Effect"],
          rows: [
            ["Discard unstaged file edits", "`git restore path/file`", "Overwrites working file from Index (cannot recover unstaged edits)"],
            ["Unstage a file (keep edits)", "`git restore --staged path/file`", "Safe; moves change out of Index back to Working Dir"],
            ["Undo local commit, keep staged", "`git reset --soft HEAD~1`", "Moves branch pointer back; Index + Working untouched"],
            ["Undo local commit, unstage", "`git reset HEAD~1` (`--mixed`)", "Resets Index; keeps edits in Working Dir"],
            ["Undo local commit & wipe edits", "`git reset --hard HEAD~1`", "Destructive on uncommitted work; local commits recoverable via `reflog`"],
            ["Undo a **pushed** commit safely", "`git revert <sha>`", "Creates a new inverse commit (for merge commits, pass `-m 1`)"],
            ["Recover after bad rebase/reset", "`git reflog` -> `git switch -c recover <sha>`", "`reflog` tracks every `HEAD` movement locally (~90 days)"],
          ],
        },
        {
          type: "callout",
          tone: "trap",
          title: "During rebase, --ours and --theirs swap meaning",
          text: "In `git merge`, `--ours` is your branch and `--theirs` is incoming. In **`git rebase`**, Git checks out `origin/main` first and replays your commits on top—so `--ours` is `main` and `--theirs` is your commit. Enabling `zdiff3` shows the `||||||| base` ancestor marker so you never guess blindly.",
        },
      ],
    },
    {
      id: "search-internals",
      title: "History Search, Bisect & Git Internals",
      summary: "O(log N) regression hunting with bisect, pickaxe search, and the 4 Git object types interviews ask.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Debug Regressions & Blame",
          caption: "Find who introduced a bug or removed a string in seconds.",
          code: `git log -S "chargeCard" -p                # Pickaxe: commit that added/removed string
git log -L 40,75:src/auth.ts              # Line-range history even across refactors
git blame -w path/file                    # Ignore whitespace-only edits
git diff main...HEAD                      # Changes on branch since merge-base with main

# Automated O(log N) binary search for breaking commit (~10 runs for 1,000 commits):
git bisect start HEAD v1.2.0
git bisect run npm test
git bisect reset`,
        },
        {
          type: "qa",
          q: "What are Git's four object types and what is a detached HEAD?",
          a: "Git stores content-addressed objects in `.git/objects`: **`blob`** (file bytes), **`tree`** (directory entries), **`commit`** (root tree pointer + parent(s) + author/message), and annotated **`tag`**. Normally `HEAD` points symbolically to a branch ref (`ref: refs/heads/main`). Checking out a raw SHA or tag puts `HEAD` directly on a commit (**detached HEAD**)—create a branch with `git switch -c fix` before committing so `git gc` does not prune your work.",
        },
      ],
    },
  ],
};
