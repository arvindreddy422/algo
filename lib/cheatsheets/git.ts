import type { CommandSheetData } from "@/lib/cheatsheets/command";

export const gitSheet: CommandSheetData = {
  kicker: "Git",
  title: "Git cheat sheet",
  subtitle: "The high-leverage workflows engineers use every day: staging, rebasing, worktrees, recovery, history search, and the internals interviews ask.",
  sections: [
    {
      id: "daily",
      title: "Daily loop",
      blurb: "Inspect, stage only what belongs in one logical commit, commit, push.",
      rows: [
        { task: "Compact status", command: "git status -sb", note: "Shows branch, ahead/behind counts, and one line per changed path." },
        { task: "Unstaged diff", command: "git diff" },
        { task: "Staged diff (about to commit)", command: "git diff --staged" },
        {
          task: "Stage selected hunks",
          command: "git add -p",
          note: "Interactively pick hunks (`y`/`n`/`s`/`e`) so debug logs stay out of your commit.",
          asked: true,
        },
        { task: "Stage all tracked modifications", command: "git add -u", note: "Stages edits and deletes of tracked files without sweeping in untracked files." },
        { task: "Stage everything in repo", command: "git add -A" },
        { task: "Commit with message", command: 'git commit -m "Fix login redirect on expired session"' },
        {
          task: "Compact visual graph log",
          command: "git log --oneline --graph --decorate -20",
          note: "Shows branch topology, tags, and upstream pointers at a glance.",
        },
        { task: "Push current branch", command: "git push" },
      ],
      patterns: [
        {
          title: "Clean single-purpose commit",
          why: "Read the diff before staging, leave unrelated tweaks unstaged, and verify staged bytes.",
          code: `git status -sb
git add -p
git diff --staged
git commit -m "Fix login redirect when session cookie is missing"
git push`,
        },
      ],
    },
    {
      id: "start",
      title: "Setup, clones & config",
      blurb: "Clone options for large repos plus the global defaults that prevent noisy diffs and merge headaches.",
      rows: [
        { task: "Clone repository", command: "git clone git@github.com:user/repo.git" },
        { task: "Fast shallow clone (CI / large repo)", command: "git clone --depth 1 --single-branch <url>" },
        { task: "Partial clone (skip old blobs)", command: "git clone --filter=blob:none <url>", note: "Full commit history, downloads file contents on demand." },
        { task: "Initialize repo with main", command: "git init -b main" },
        { task: "Inspect remotes", command: "git remote -v" },
        { task: "First push & track upstream", command: "git push -u origin HEAD" },
      ],
      patterns: [
        {
          title: "Recommended global config (once per machine)",
          why: "`pull.rebase` avoids stray merge commits; `rerere` remembers resolved conflicts; `zdiff3` shows the common ancestor during conflicts; `histogram` produces cleaner diffs.",
          code: `git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
git config --global pull.rebase true
git config --global rebase.autoStash true
git config --global fetch.prune true
git config --global merge.conflictStyle zdiff3
git config --global rerere.enabled true
git config --global diff.algorithm histogram`,
        },
        {
          title: "Essential .gitignore",
          why: "Commit `.gitignore` before adding secrets or build outputs; ignoring an already-tracked file requires `git rm --cached <file>`.",
          lang: "plaintext",
          code: `node_modules/
.env
.env.*
!.env.example
dist/
*.log
.DS_Store`,
        },
      ],
    },
    {
      id: "branches",
      title: "Branches & worktrees",
      blurb: "One branch per task. Use worktrees when you need two branches checked out simultaneously without stashing.",
      rows: [
        { task: "List branches + tracking + ahead/behind", command: "git branch -vv" },
        {
          task: "Create and switch",
          command: "git switch -c feature/login",
          note: "`git switch -` jumps back to the previous branch (like `cd -`).",
        },
        { task: "Switch to existing branch", command: "git switch main" },
        { task: "Merge branch into current", command: "git merge feature/login", asked: true },
        { task: "Force a merge commit (preserve branch)", command: "git merge --no-ff feature/login" },
        { task: "Delete merged local branch", command: "git branch -d feature/login" },
        {
          task: "Force-delete unmerged local branch",
          command: "git branch -D feature/login",
          warn: "Drops unmerged commits from the branch ref (recoverable briefly via `git reflog`).",
        },
        { task: "Delete remote branch", command: "git push origin --delete feature/login" },
        {
          task: "Check out second branch in parallel folder",
          command: "git worktree add ../repo-hotfix main",
          note: "Review PRs or run tests on `main` without losing build caches or stashing WIP.",
        },
        { task: "List and remove worktrees", command: "git worktree list && git worktree remove ../repo-hotfix" },
      ],
    },
    {
      id: "sync",
      title: "Sync, rebase & history cleanup",
      blurb: "Keep local commits clean before review. Never rewrite commits that teammates have already pulled.",
      rows: [
        {
          task: "Update remote-tracking refs safely",
          command: "git fetch --prune",
          note: "Updates `origin/*` and deletes stale tracking refs without touching your working tree.",
          asked: true,
        },
        {
          task: "Fetch and merge",
          command: "git pull",
          note: "Equivalent to `git fetch` followed by `git merge` (or `rebase` if `pull.rebase=true`).",
          asked: true,
        },
        { task: "Replay branch onto latest origin/main", command: "git fetch && git rebase origin/main", asked: true },
        {
          task: "Interactive rebase (squash, reword, reorder)",
          command: "git rebase -i HEAD~4",
          note: "Use `fixup` to fold fixes silently, `reword` to edit a message, `drop` to remove a commit.",
          asked: true,
        },
        {
          task: "Create a fixup commit for an earlier SHA",
          command: "git commit --fixup <sha>",
          note: "Pair with `git rebase -i --autosquash origin/main` to auto-fold fixes before merging.",
        },
        {
          task: "Transplant stacked branch onto new base",
          command: "git rebase --onto main old-parent feature",
          note: "Replays only commits unique to `feature` after `old-parent` onto `main`.",
        },
        { task: "Abort or continue a rebase", command: "git rebase --abort   # or: git add <file> && git rebase --continue" },
      ],
      patterns: [
        {
          title: "PR hygiene: fixup + autosquash + safe force-push",
          why: "Address review feedback with clean `--fixup` commits, fold them into the original commits, and update the PR branch safely.",
          code: `git add -p
git commit --fixup <target-sha>
git fetch origin
GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main
git push --force-with-lease`,
        },
      ],
    },
    {
      id: "undo",
      title: "Undo, stash & recovery",
      blurb: "Discard working edits with `restore`, move local pointers with `reset`, undo pushed commits with `revert`, and rescue mistakes with `reflog`.",
      rows: [
        {
          task: "Discard unstaged edits in a file",
          command: "git restore path/file",
          warn: "Unstaged changes in that file are permanently overwritten.",
        },
        {
          task: "Unstage a file (keep edits)",
          command: "git restore --staged path/file",
          note: "Replaces the older `git reset HEAD path/file`.",
        },
        {
          task: "Remove untracked files (dry-run first!)",
          command: "git clean -fdn",
          warn: "Inspect `-fdn` output before running `git clean -fd` (permanently deletes untracked files/dirs).",
        },
        {
          task: "Undo last commit, keep changes staged",
          command: "git reset --soft HEAD~1",
          asked: true,
        },
        {
          task: "Undo last commit, unstage changes",
          command: "git reset HEAD~1",
          note: "Mixed reset (default): keeps edits in working tree.",
          asked: true,
        },
        {
          task: "Undo last commit and delete edits",
          command: "git reset --hard HEAD~1",
          warn: "Destroys local uncommitted changes. Use only on unpushed commits.",
          asked: true,
        },
        { task: "Reset local branch to match origin exactly", command: "git fetch && git reset --hard origin/main" },
        {
          task: "Undo a pushed commit safely",
          command: "git revert <sha>",
          note: "Creates a new inverse commit; for a merge commit, pass `git revert -m 1 <merge-sha>`.",
          asked: true,
        },
        {
          task: "Amend last commit message or add staged files",
          command: "git commit --amend --no-edit",
          warn: "Creates a new SHA; never amend commits already pushed to shared branches.",
          asked: true,
        },
        {
          task: "Stash specific hunks or untracked files",
          command: 'git stash push -u -m "wip auth"',
          note: "Use `git stash push -p` to stash selected hunks; `git stash branch fix-wip` turns a stash into a branch.",
          asked: true,
        },
        {
          task: "Recover lost commits or resets",
          command: "git reflog",
          note: "Finds previous `HEAD` SHAs (~90 days locally). Recover with `git switch -c recover <sha>`.",
          asked: true,
        },
      ],
    },
    {
      id: "conflicts",
      title: "Conflicts, cherry-pick & releases",
      blurb: "Resolve conflicts cleanly, port single fixes, and tag releases.",
      rows: [
        { task: "Abort a conflicted merge", command: "git merge --abort" },
        {
          task: "Pick one side during a conflict",
          command: "git restore --ours path/file   # or --theirs",
          warn: "During a `rebase`, `--ours` is the upstream base (`main`) and `--theirs` is your replayed commit—opposite of `merge`.",
        },
        {
          task: "Copy a single commit onto current branch",
          command: "git cherry-pick <sha>",
          note: "Useful for backporting a hotfix to a release branch.",
          asked: true,
        },
        {
          task: "Force-push safely after rebase/amend",
          command: "git push --force-with-lease",
          warn: "Aborts if someone else pushed new commits you have not fetched yet.",
          asked: true,
        },
        {
          task: "Create and push an annotated release tag",
          command: 'git tag -a v1.4.0 -m "Release 1.4.0" && git push origin v1.4.0',
          note: "Prefer annotated tags (`-a`) over lightweight tags for releases; they store tagger, date, and message.",
        },
      ],
      patterns: [
        {
          title: "Reading zdiff3 conflict markers",
          why: "`zdiff3` shows the common ancestor (`|||||||`) between yours and theirs so you can see *what each side actually changed*.",
          lang: "plaintext",
          code: `<<<<<<< HEAD (your current branch)
timeout = 30
||||||| base (common ancestor)
timeout = 10
=======
timeout = 60
>>>>>>> feature/retry`,
        },
      ],
    },
    {
      id: "history",
      title: "Search, blame & bisect",
      blurb: "Tools for finding when a bug appeared and why a line exists.",
      rows: [
        { task: "Inspect one commit and its patch", command: "git show <sha>" },
        { task: "Fast grep respecting .gitignore", command: 'git grep -n "rateLimit"' },
        { task: "Who last changed each line (ignore whitespace)", command: "git blame -w path/file", asked: true },
        {
          task: "Find commit that added/removed a string (pickaxe)",
          command: 'git log -S "chargeCard" -p',
          note: "Use `-G <regex>` to match changes to lines matching a regex.",
          asked: true,
        },
        {
          task: "History of a line range in a file",
          command: "git log -L 40,75:src/auth.ts",
          note: "Tracks a function across commits even if lines shifted.",
        },
        {
          task: "Changes on this branch since diverging from main",
          command: "git diff main...HEAD",
          note: "Three dots diffs from the merge base (`git merge-base main HEAD`).",
        },
        {
          task: "Binary-search for the breaking commit",
          command: "git bisect start HEAD v1.2.0 && git bisect run npm test",
          note: "Automates `O(log N)` search using exit status (0 = good, non-zero = bad). Finish with `git bisect reset`.",
          asked: true,
        },
      ],
    },
    {
      id: "interview",
      title: "Interview answers",
      blurb: "Short, accurate explanations covering Git's data model and team workflows.",
      answers: [
        {
          q: "What are Git's four object types and the three trees?",
          a: "Git is a content-addressed DAG of four objects stored under `.git/objects`: `blob` (file bytes), `tree` (directory entries), `commit` (pointer to a root tree, parent commit(s), author, message), and annotated `tag`. Locally you work across three trees: the working directory, the staging index (next commit snapshot), and `HEAD` (current commit).",
        },
        {
          q: "What is HEAD, and what is a detached HEAD?",
          a: "`HEAD` normally points symbolically to a branch ref (e.g., `ref: refs/heads/main`). Checking out a raw commit SHA or tag puts `HEAD` directly on that commit (detached). Any new commits made there have no branch pointing to them until you create one with `git switch -c my-branch`.",
        },
        {
          q: "What is the difference between git fetch and git pull?",
          a: "`git fetch` downloads new objects and updates remote-tracking refs like `origin/main` without touching your working tree or local branches. `git pull` runs `git fetch` followed by `git merge` (or `git rebase` with `--rebase` / `pull.rebase=true`).",
        },
        {
          q: "Merge vs. rebase vs. squash-merge?",
          a: "Merge preserves exact branch history and adds a two-parent merge commit (unless fast-forward is possible). Rebase replays your commits onto a new base for a linear history—safe on unshared feature branches, dangerous on shared branches like `main`. Squash-merge collapses all PR commits into a single commit on `main`.",
        },
        {
          q: "What do reset --soft, --mixed, and --hard do?",
          a: "All three move the current branch pointer to the target commit. `--soft` leaves both the staging index and working tree untouched (changes stay staged). `--mixed` (default) resets the index but keeps working-tree files. `--hard` resets both index and working tree, discarding uncommitted edits.",
        },
        {
          q: "When do you use reset vs. revert, and how do you revert a merge?",
          a: "Use `reset` only on local, unpushed commits because it rewrites branch history. Use `revert` on pushed/shared branches because it adds a new commit that applies the inverse patch. Reverting a merge commit requires `-m 1` (`git revert -m 1 <sha>`) to tell Git which parent is the mainline.",
        },
        {
          q: "Why prefer git push --force-with-lease over --force?",
          a: "`--force` blindly overwrites the remote branch. `--force-with-lease` checks that the remote tip still matches what you last fetched; if a teammate pushed a commit in the meantime, the push is rejected instead of wiping their work.",
        },
        {
          q: "How does git bisect find regressions so quickly?",
          a: "It performs a binary search over the commit DAG between a known good commit and a bad commit, finding the breaking commit in `O(log N)` steps (~10 checks for 1,000 commits). With `git bisect run <test-cmd>`, it finds the culprit automatically.",
        },
        {
          q: "How do you recover a commit lost after reset --hard or a bad rebase?",
          a: "`git reflog` records every movement of `HEAD` and branch refs locally (~90 days by default before `git gc` prunes unreachable objects). Find the pre-mistake SHA in `git reflog` and restore it with `git switch -c recover <sha>` or `git reset --hard <sha>`.",
        },
      ],
    },
  ],
};
