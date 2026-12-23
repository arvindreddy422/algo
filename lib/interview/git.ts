import type { InterviewTrack } from "./types";

export const gitInterview: InterviewTrack = {
  slug: "git",
  title: "Git Interview Question Bank",
  blurb:
    "60 most-asked, tricky, and internals-focused Git questions—covering the Three Trees, rebasing traps, recovery via reflog/fsck, bisect forensics, object DAG mechanics, and large-repo workflows.",
  guideHref: "/git",
  guideLabel: "Git Learning Guide",
  levels: [
    {
      id: "core-workflow",
      title: "1. Three Trees & Daily Mechanics",
      subtitle: "Core Model · Everyday Traps",
      focus: "Working directory, staging index, HEAD, diffing, ignoring tracked files, and safe fetching.",
      topics: [
        {
          id: "trees-staging",
          title: "Snapshots, Staging & Diffing",
          questions: [
            {
              q: "What are Git's 'Three Trees', and how do `git diff`, `git diff --staged`, and `git diff HEAD` compare them?",
              hint: "Working Directory, Staging Index, HEAD.",
              a: "Git maintains the **Working Directory** (files on disk), the **Staging Index** (snapshot queued for next commit), and **`HEAD`** (last commit). `git diff` compares Working vs. Index; `git diff --staged` compares Index vs. `HEAD`; `git diff HEAD` compares Working vs. `HEAD`.",
            },
            {
              q: "Why does `git diff main..feature` behave differently from `git diff main...feature`?",
              hint: "Two dots diff branch tips; three dots diff from the common ancestor.",
              a: "`git diff A..B` compares the current tips of `A` and `B` directly (showing commits made on `A` since branching as inverse changes!). `git diff A...B` (three dots) diffs from `git merge-base A B` to `B`, showing **only** what `B` changed since diverging from `A`.",
              code: `git diff main...HEAD   # Exact PR diff: only changes introduced on this branch`,
              lang: "bash",
            },
            {
              q: "You added `.env` to `.gitignore`, yet `git status` still tracks edits to `.env`. Why, and how do you fix it without deleting `.env` locally?",
              hint: "`.gitignore` only applies to untracked files.",
              a: "`.gitignore` ignores **untracked** paths only; once a file is in the index, Git keeps tracking it. Remove it from the index without deleting the local file using `git rm --cached .env`, commit, and ensure `.env` is listed in `.gitignore`.",
              code: `git rm --cached .env
git commit -m "Stop tracking .env"`,
              lang: "bash",
            },
            {
              q: "What is the difference between `git add -A`, `git add .`, and `git add -u`?",
              hint: "Untracked files vs. tracked modifications/deletes vs. subdirectory scope.",
              a: "`git add -u` stages modifications and deletions of **already tracked** files only (ignores untracked files). `git add .` stages new/modified/deleted files in the current directory and below. `git add -A` stages everything across the entire repository regardless of current subdirectory.",
            },
            {
              q: "Why is `git add -p` preferred over `git add .`, and what do `s` and `e` do inside it?",
              hint: "Split hunk (`s`) and edit hunk (`e`).",
              a: "`git add -p` lets you stage individual diff hunks so debug logs or unrelated tweaks stay out of your commit. `s` splits a large hunk into smaller hunks when blank lines separate changes; `e` opens your editor to stage specific lines inside a single hunk.",
            },
            {
              q: "What is the difference between `git fetch` and `git pull`?",
              hint: "Remote-tracking refs vs. modifying working branch.",
              a: "`git fetch` downloads new objects from `origin` and updates remote-tracking refs (`origin/main`) without touching your working tree or local branches. `git pull` runs `git fetch` followed by `git merge` (or `git rebase` when `pull.rebase=true`).",
            },
            {
              q: "Why does `git fetch --prune` matter in active repositories?",
              hint: "Stale `origin/*` refs after PR branches are deleted on GitHub.",
              a: "Without `--prune` (or `git config --global fetch.prune true`), deleting a branch on GitHub leaves stale `origin/<branch>` refs locally forever, cluttering `git branch -a` and tab completion.",
            },
            {
              q: "What is the difference between `git switch` / `git restore` and the older `git checkout`?",
              hint: "`checkout` was overloaded for both branches and files.",
              a: "`git checkout` handled both switching branches and overwriting files—making typos dangerous (`git checkout -- file` vs `git checkout branch`). Git 2.23 split them into `git switch` (branch operations only) and `git restore` (working-tree/index file operations).",
            },
            {
              q: "How do `.gitattributes` and `core.autocrlf` prevent cross-OS whitespace noise?",
              hint: "Force LF normalization in the repository regardless of OS.",
              a: "Commit a `.gitattributes` file (e.g., `* text=auto eol=lf`) so Git normalizes line endings to LF on commit across macOS, Linux, and Windows rather than relying on per-machine `core.autocrlf` settings.",
            },
            {
              q: "What happens if you edit a file, `git add` it, edit it again, and run `git commit`?",
              hint: "The Index holds a snapshot, not a live pointer.",
              a: "Only the **first** version (captured in the Staging Index at `git add` time) is committed. The second edit remains unstaged in the Working Directory.",
            },
            {
              q: "What does `git status -sb` show that plain `git status` hides at a glance?",
              hint: "Ahead/behind tracking counts in one header line.",
              a: "`git status -sb` shows `## feat/x...origin/feat/x [ahead 2, behind 1]` plus compact two-column status codes (`M ` staged vs ` M` unstaged vs `MM` both).",
            },
            {
              q: "When should you use `--assume-unchanged` vs `--skip-worktree`?",
              hint: "Performance hint vs. intentionally ignoring local config changes.",
              a: "`--assume-unchanged` is a filesystem stat optimization (Git may discard it on reset/checkout). `--skip-worktree` tells Git to preserve local modifications to a tracked template file—though keeping untracked local overrides ignored via `.gitignore` is safer.",
            },
            {
              q: "How do you stage changes to a file you already marked `--skip-worktree`, or list such files?",
              hint: "`git ls-files -v` marks them with lowercase `h` or `S`.",
              a: "Run `git ls-files -v | grep '^[hs]'` (or `S` for skip-worktree) to find hidden tracked files, and clear the flag with `git update-index --no-skip-worktree <file>` before staging.",
            },
            {
              q: "What does `git diff --check` catch before you commit?",
              hint: "Trailing whitespace and leftover conflict markers.",
              a: "`git diff --check` scans for trailing whitespace, mixed tabs/spaces, and unresolved `<<<<<<<` / `>>>>>>>` conflict markers, exiting non-zero if found.",
            },
            {
              q: "Why does `git log main..feature` sometimes differ from what you expect after a merge from `main`?",
              hint: "Reachability set difference (`feature` minus `main`).",
              a: "`A..B` in `git log` means commits reachable from `B` and **not** reachable from `A`. Unlike `git diff A..B` (tip comparison), `git log A..B` shows every commit unique to `B`—and if `B` merged `A`, commits on `A` remain excluded.",
            },
          ],
        },
      ],
    },
    {
      id: "branch-rebase-conflicts",
      title: "2. Branching, Rebasing & Conflicts",
      subtitle: "History Shaping · Team Workflows",
      focus: "Merge vs rebase vs squash, stacked branches, autosquash, rerere, and force-with-lease.",
      topics: [
        {
          id: "rebase-merge",
          title: "Merge, Rebase & Conflict Mechanics",
          questions: [
            {
              q: "Compare fast-forward merge, `--no-ff` merge, rebase, and squash-merge.",
              hint: "Commit SHAs, merge commits, and bisectability.",
              a: "**Fast-forward** moves the branch pointer forward with no merge commit. **`--no-ff`** creates a 2-parent merge commit preserving branch grouping. **Rebase** replays commits onto a new base, producing a linear history with **new SHAs**. **Squash-merge** collapses all branch commits into one commit on `main` (clean log, loses per-commit granularity).",
            },
            {
              q: "Why is rebasing a shared branch dangerous, and when is rebasing completely safe?",
              hint: "Rewriting SHAs that teammates already pulled.",
              a: "Rebase creates **new commit SHAs** for every replayed commit. If teammates already pulled the old SHAs, their next `git pull` re-merges duplicated commits and causes messy conflicts. Rebase is safe on local or solo PR branches before merge; never rebase shared `main` or collaborative branches without team coordination.",
            },
            {
              q: "Why is `git push --force-with-lease` strictly safer than `git push --force`, and when can even `--force-with-lease` surprise you?",
              hint: "Background `git fetch` updates your local tracking ref!",
              a: "`--force-with-lease` rejects the push if the remote branch tip differs from your local `origin/<branch>` ref—preventing you from overwriting a teammate's commit. **Gotcha:** if your IDE runs `git fetch` automatically in the background without you reviewing it, your tracking ref updates and `--force-with-lease` allows the push. Use `--force-if-includes` for extra protection.",
            },
            {
              q: "During a `git rebase`, why do `--ours` and `--theirs` mean the opposite of what they mean during `git merge`?",
              hint: "Who is `HEAD` during a rebase?",
              a: "During `git merge`, `HEAD` is your current branch (`--ours`) and the merged branch is `--theirs`. During `git rebase origin/main`, Git first checks out `origin/main` as `HEAD` (`--ours`!) and replays your branch commits one by one (`--theirs`!).",
            },
            {
              q: "How does `merge.conflictStyle = zdiff3` make resolving tricky conflicts dramatically easier?",
              hint: "Common ancestor block (`|||||||`).",
              a: "Standard conflict markers only show `ours` and `theirs`, hiding what changed on each side. `zdiff3` adds a middle `||||||| base` section showing the **common ancestor**, so you can immediately tell whether a line was deleted by one side or edited by both.",
              code: `<<<<<<< HEAD
timeout = 30
||||||| base
timeout = 10
=======
timeout = 60
>>>>>>> feature/retry`,
              lang: "plaintext",
            },
            {
              q: "How does `git rebase --onto` transplant a stacked branch whose parent branch was squashed or deleted?",
              hint: "Specify `<newbase> <oldbase> <branch>`.",
              a: "If `feat-b` branched off `feat-a`, and `feat-a` was squash-merged into `main`, plain `git rebase main` will conflict on `feat-a`'s old commits. `git rebase --onto main feat-a feat-b` replays **only** commits unique to `feat-b` after `feat-a` onto `main`.",
              code: `git rebase --onto main feat-a feat-b`,
              lang: "bash",
            },
            {
              q: "What is the `--fixup` + `rebase -i --autosquash` workflow for PR review comments?",
              hint: "Automatically sorts and marks `fixup` lines in interactive rebase.",
              a: "Commit review fixes with `git commit --fixup <target-sha>`. Later, `git rebase -i --autosquash origin/main` automatically moves each `fixup!` commit directly under its target commit and changes `pick` to `fixup`, keeping PR history spotless.",
              code: `git commit --fixup abc1234
GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main`,
              lang: "bash",
            },
            {
              q: "What does `git rerere` do during long-running rebases or repeated merge conflicts?",
              hint: "Reuse Recorded Resolution.",
              a: "When `rerere.enabled=true`, Git records a fingerprint of each conflict and how you resolved it. If you encounter the exact same conflict across future rebases or branches, Git auto-applies your previous resolution.",
            },
            {
              q: "What is the difference between `squash` and `fixup` in `git rebase -i`?",
              hint: "Commit message handling.",
              a: "Both fold the commit's changes into the previous commit. `squash` pauses to let you combine/edit both commit messages; `fixup` discards the folded commit's message silently.",
            },
            {
              q: "How does `git rebase --update-refs` help when maintaining stacked PR branches?",
              hint: "Moves intermediate branch pointers automatically.",
              a: "Added in Git 2.38, `--update-refs` automatically updates any intermediate branch labels pointing to commits along the rebased chain, instead of leaving lower stacked branches pointing at orphaned old SHAs.",
            },
            {
              q: "How do `git worktree` checkouts solve the 'stash-and-rebuild' problem?",
              hint: "Multiple working trees sharing one `.git` object store.",
              a: "`git worktree add ../repo-hotfix main` checks out another branch in a parallel directory sharing the same `.git` database. You keep your current build cache, IDE state, and uncommitted WIP intact while testing or reviewing `main`.",
            },
            {
              q: "Why does Git refuse to create a worktree for a branch that is already checked out elsewhere?",
              hint: "Two working trees editing the same branch ref would desync index vs HEAD.",
              a: "Because committing in one worktree would advance the branch ref while the second worktree's index and working tree still reflect the old commit. Detach `HEAD` (`--detach`) or check out a different branch name instead.",
            },
            {
              q: "When you cherry-pick a commit (`git cherry-pick <sha>`), what happens if you later merge that source branch?",
              hint: "Different SHA, identical patch -> potential conflict or duplicate commit.",
              a: "Cherry-picking creates a **new commit SHA** with the same diff. When you later merge the original branch, Git sees two distinct commits touching the same lines—if both branches diverged further on those lines, you can hit unnecessary conflicts.",
            },
            {
              q: "What does `diff.algorithm = histogram` fix compared to Git's default `myers` diff?",
              hint: "Shifted braces and repeated boilerplate lines.",
              a: "`histogram` prioritizes low-frequency lines as anchors, avoiding the ugly shifted-closing-brace diffs `myers` produces when two functions are inserted or reordered.",
            },
            {
              q: "How do you merge a PR cleanly when a rebase conflict happens on every single commit in a 15-commit branch?",
              hint: "Squash locally or merge `main` once before interactive cleanup.",
              a: "Instead of resolving the same conflict 15 times during `git rebase`, either `git reset --soft $(git merge-base main HEAD)` and make 1 clean commit before rebasing, or merge `main` cleanly if your team uses squash-on-merge.",
            },
          ],
        },
      ],
    },
    {
      id: "undo-forensics",
      title: "3. Undo, Recovery & History Forensics",
      subtitle: "Zero-Panic Recovery · Bug Hunting",
      focus: "Reset vs revert, merge revert -m 1, reflog, fsck, stash traps, bisect, pickaxe, and blame.",
      topics: [
        {
          id: "undo-forensics-qa",
          title: "Recovery & Bug Hunting",
          questions: [
            {
              q: "Contrast `git reset --soft`, `--mixed`, and `--hard` across the Three Trees.",
              hint: "HEAD always moves; Index and Working Dir vary.",
              a: "All three move the current branch (`HEAD`) to the target commit. `--soft` leaves Index and Working Dir untouched (changes stay staged). `--mixed` (default) resets Index to match target, keeping edits in Working Dir. `--hard` resets all three, discarding uncommitted edits.",
            },
            {
              q: "Why should you use `git revert` instead of `git reset` on `main`, and how do you revert a merge commit?",
              hint: "Rewriting pushed history vs. inverse commit + mainline parent `-m 1`.",
              a: "`reset` rewrites branch history, breaking teammates who pulled `main`. `revert` appends a new commit applying the inverse patch. For a **merge commit** (2 parents), Git needs `-m 1` (`git revert -m 1 <merge-sha>`) to know which parent was the mainline (`main`).",
            },
            {
              q: "Tricky follow-up: After you `git revert -m 1 <merge-sha>` on `main`, you fix the bug on the feature branch and merge it again—why are the old feature commits missing from `main`?!",
              hint: "Re-merging an already-merged branch doesn't replay old commits; the revert commit wins!",
              a: "Because `main` already has the feature branch's commits in its ancestor history, merging the branch again only pulls in **new** commits—leaving the `revert` commit's deletions intact! Fix: `git revert <revert-sha>` (revert the revert) or rebase the feature branch onto fresh SHAs before merging.",
            },
            {
              q: "How do you recover commits 'lost' after `git reset --hard HEAD~3` or a botched rebase?",
              hint: "`git reflog` records local HEAD and branch movements.",
              a: "`git reflog` logs every local `HEAD` movement (~90 days by default before `git gc`). Find the SHA prior to the mistake and run `git switch -c recover <sha>` or `git reset --hard <sha>`.",
              code: `git reflog -n 15
git switch -c recover HEAD@{2}`,
              lang: "bash",
            },
            {
              q: "What if you ran `git reset --hard` on **uncommitted** edits, or lost a commit that was never on a branch (e.g., detached HEAD + expired reflog)?",
              hint: "Uncommitted work not `git add`ed isn't in `.git/objects`; staged blobs are!",
              a: "Uncommitted work that was never `git add`ed is gone from Git (check IDE local history). However, anything you **staged** or **committed** created blob/commit objects in `.git/objects`—find unreachable objects with `git fsck --lost-found` and inspect `.git/lost-found/`.",
            },
            {
              q: "How do you undo an accidental `git commit --amend` if you already ran it?",
              hint: "`HEAD@{1}` in `git reflog` points to the pre-amend commit.",
              a: "`commit --amend` creates a brand-new commit SHA, leaving the pre-amend SHA in `git reflog`. Recover with `git reset --soft HEAD@{1}`.",
            },
            {
              q: "What happens if you run `git stash pop` and it hits a conflict?",
              hint: "The stash entry is NOT dropped on conflict!",
              a: "When `git stash pop` conflicts, Git aborts dropping the stash so you do not lose data. After resolving the conflict, remember to run `git stash drop` manually—or use `git stash apply` explicitly.",
            },
            {
              q: "Why is `git stash push -u` dangerous to combine carelessly with `git clean`, and how do you stash only specific hunks?",
              hint: "`git stash push -p` and `git stash branch`.",
              a: "`git stash push -u` includes untracked files (excluding `.gitignore` unless `-a` is passed). Use `git stash push -p -m \"wip\"` to stash selected hunks, and `git stash branch fix-wip` to turn a stash cleanly into a new branch at the commit where it was created.",
            },
            {
              q: "How does `git clean -fd` behave, and how do you preview before deleting?",
              hint: "Dry-run `-n` and ignored files `-x`.",
              a: "`git clean -fd` permanently deletes untracked files (`-f`) and directories (`-d`). Always run `git clean -fdn` (dry-run) first! Add `-x` only if you intentionally want to wipe `.gitignore`d artifacts like `node_modules` or build outputs.",
            },
            {
              q: "How does `git bisect` find a regression in 10 steps across 1,000 commits, and how do you automate it?",
              hint: "Binary search over the commit DAG + `git bisect run`.",
              a: "`git bisect` binary-searches the commit graph between a `bad` commit and a `good` commit (`O(log2 N)` steps). Automate it with `git bisect run <cmd>` where exit `0` = good, `1..127` (except `125`) = bad, and `125` = skip unbuildable commit.",
              code: `git bisect start HEAD v1.4.0
git bisect run go test ./pkg/auth
git bisect reset`,
              lang: "bash",
            },
            {
              q: "What is the difference between `git log -S <string>` (pickaxe) and `git log -G <regex>`?",
              hint: "Count change of occurrences vs. regex match inside diff hunks.",
              a: "`git log -S \"foo\"` finds commits where the **total count** of `\"foo\"` in a file changed (great for finding when a function was added or deleted, ignoring moves). `git log -G \"foo.*bar\"` finds commits where any added/removed diff line matches the regex.",
            },
            {
              q: "How do you make `git blame` ignore formatting PRs and track code moved across files?",
              hint: "`-w`, `-M`, `-C`, and `--ignore-revs-file`.",
              a: "Pass `-w` to ignore whitespace, `-M` to detect lines moved within a file, and `-C -C` to detect lines copied from other files. Teams also commit a `.git-blame-ignore-revs` file of mass-formatter SHAs and configure `blame.ignoreRevsFile`.",
            },
            {
              q: "How do you inspect the history of a single function even as line numbers shift over time?",
              hint: "`git log -L`.",
              a: "Use `git log -L :myFunc:path/file.go` (or line range `git log -L 40,75:src/auth.ts`) to trace every commit that modified that function.",
            },
            {
              q: "Why does `git tag -a v1.2.0 -m \"...\"` beat a lightweight `git tag v1.2.0` for releases?",
              hint: "Full Git object with tagger, timestamp, and GPG/SSH signature support.",
              a: "A lightweight tag is just a bare ref pointer to a commit. An **annotated tag** (`-a`) creates a full signed-capable Git object recording tagger identity, date, and release notes—and `git describe` uses annotated tags by default.",
            },
            {
              q: "How do you restore a single deleted file from an old commit without checking out the whole commit?",
              hint: "`git restore --source=<sha> -- <path>`.",
              a: "Run `git restore --source=<sha> -- path/to/deleted.file` (or `git checkout <sha> -- path`), which restores just that path from `<sha>` into your working tree.",
            },
          ],
        },
      ],
    },
    {
      id: "internals-scale",
      title: "4. Git Internals, Security & Large Repos",
      subtitle: "Object Model · Secrets Purge · Monorepo Scale",
      focus: "Blobs/trees/commits, detached HEAD, purging leaked secrets, shallow/partial clones, sparse checkout, hooks.",
      topics: [
        {
          id: "internals-scale-qa",
          title: "Git Internals & Production Edge Cases",
          questions: [
            {
              q: "Explain Git's 4 object types and why identical files across 50 commits do not bloat `.git/objects`.",
              hint: "Content-addressed storage (`blob`, `tree`, `commit`, `tag`).",
              a: "Git stores content-addressed objects hashed by content: **`blob`** (file bytes, no filename), **`tree`** (directory listing mapping names/modes to blobs/subtrees), **`commit`** (root tree pointer, parent SHA(s), author, message), and **`tag`**. Unchanged files reuse the exact same `blob` SHA across commits, and `git gc` compresses deltas into packfiles.",
            },
            {
              q: "What is a detached `HEAD`, and how do you avoid losing commits made in that state?",
              hint: "`HEAD` points to a raw commit SHA instead of `refs/heads/<branch>`.",
              a: "Normally `.git/HEAD` contains `ref: refs/heads/main`. Checking out a tag or raw SHA writes the commit hash directly into `HEAD`. Commits made there have no branch ref; switching away orphans them until `git gc` prunes them. Save them by running `git switch -c new-branch` before leaving.",
            },
            {
              q: "Why does `git rm secret.key && git commit` NOT remove a leaked secret from Git?",
              hint: "History is immutable; old commits still point to the `blob`.",
              a: "The commit deleting `secret.key` only removes it from the latest `tree`—the secret `blob` remains inside every earlier commit in `.git/objects` and on GitHub. **Rule:** (1) **Rotate/revoke the secret immediately**, then (2) rewrite history with `git filter-repo --path secret.key --invert-paths` and force-push.",
              code: `git filter-repo --path .env.prod --invert-paths
git push --force --all`,
              lang: "bash",
            },
            {
              q: "Why does `git commit` create a completely new SHA if you change only the commit timestamp or author?",
              hint: "Commit hash covers tree + parent(s) + author + committer + timestamps + message.",
              a: "A commit SHA hashes the entire commit header (tree SHA, parent SHAs, author/committer name, email, and timestamps) plus the message. That makes Git history tamper-evident.",
            },
            {
              q: "Compare shallow clone (`--depth 1`), blobless partial clone (`--filter=blob:none`), and treeless clone (`--filter=tree:0`).",
              hint: "CI speed vs. full history (`blame`/`log`) vs. monorepo disk savings.",
              a: "**`--depth 1`** truncates history (fastest for CI builds, breaks `git blame`/Gitleaks). **`--filter=blob:none`** downloads all commits and trees so `git log` works, fetching file blobs on demand (best for developer monorepos). **`--filter=tree:0`** omits trees too (good only for one-shot CI).",
            },
            {
              q: "How does `git sparse-checkout` speed up working inside a huge monorepo?",
              hint: "Cone mode materializes only selected subdirectories.",
              a: "`git sparse-checkout init --cone && git sparse-checkout set services/orders` keeps your working directory limited to `services/orders` (plus root files), making `git status` and IDE indexing orders of magnitude faster.",
            },
            {
              q: "What is the difference between a `.git/hooks/` client hook and a server-side hook, and why can't client hooks enforce security?",
              hint: "`--no-verify` bypasses client hooks.",
              a: "Client hooks (`pre-commit`, `commit-msg`) are not versioned inside `.git/hooks` by default and any user can skip them with `git commit --no-verify`. Security gates (secret scanning, signed commits, CI checks) must be enforced server-side via branch protection and CI.",
            },
            {
              q: "What are Git submodules vs. subtrees, and what is the #1 submodule footgun?",
              hint: "Submodule points to a pinned commit SHA, not a branch, and `git pull` doesn't update it.",
              a: "A submodule embeds a pointer to a specific commit SHA of another repo; `git pull` alone leaves the submodule directory at the old SHA (or detached HEAD) unless you run `git submodule update --init --recursive` (or `git pull --recurse-submodules`).",
            },
            {
              q: "What is the difference between Author Date and Committer Date in a Git commit?",
              hint: "Rebase and cherry-pick preserve Author, update Committer.",
              a: "**Author** is who originally wrote the patch and when; **Committer** is who last applied or rewrote the commit (updated during `rebase`, `cherry-pick`, or `commit --amend`).",
            },
            {
              q: "How do `git fsck` and `git maintenance` keep large local repos healthy?",
              hint: "Integrity verification and background prefetch/packfile optimization.",
              a: "`git fsck` verifies SHA integrity and connectivity of all objects in `.git/objects`. `git maintenance start` schedules background `prefetch`, `commit-graph`, and incremental repacking so `git log` and `git status` stay instantaneous.",
            },
            {
              q: "How do you safely split a huge commit into two smaller commits before pushing?",
              hint: "`git reset HEAD~1` (mixed) + `git add -p`.",
              a: "Run `git reset HEAD~1` (keeps all edits in Working Dir), then stage the first logical change with `git add -p` and commit, then stage and commit the second part.",
            },
            {
              q: "What happens if a file changes from executable (`100755`) to non-executable (`100644`) on disk?",
              hint: "Git tracks the executable mode bit inside `tree` entries.",
              a: "Git records file mode `100644` vs `100755` in the `tree` object (`core.fileMode`). If a script loses `+x`, CI runners fail with `Permission denied`; restore with `git update-index --chmod=+x script.sh`.",
            },
            {
              q: "Why does `git checkout` or `git switch` refuse to switch branches if you have uncommitted changes, and when does it allow it?",
              hint: "Overlap between dirty files and target branch differences.",
              a: "Git allows switching branches if the dirty file is **identical** in both `HEAD` and the target branch (carrying your edit over). It blocks switching only if the target branch has a different version of that dirty file to avoid overwriting your work.",
            },
            {
              q: "How do you sign commits with SSH keys instead of GPG?",
              hint: "`gpg.format = ssh` + `user.signingkey`.",
              a: "Modern Git supports SSH commit signing out of the box (`git config --global gpg.format ssh`, `user.signingkey ~/.ssh/id_ed25519.pub`), avoiding GPG keyring expiration headaches while showing Verified badges on GitHub.",
            },
            {
              q: "How does Git store an empty directory, and why do teams commit `.gitkeep`?",
              hint: "`tree` objects only index `blob`s and non-empty subtrees.",
              a: "Git tracks **file content**, not empty directories—a `tree` cannot exist without at least one `blob` or child tree. Adding a 0-byte `.gitkeep` file gives Git a `blob` so the directory exists on clone.",
            },
          ],
        },
      ],
    },
  ],
};
