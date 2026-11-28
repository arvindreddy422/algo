## Guide

Most developers don't memorize every git command. They keep a reliable git cheat sheet nearby and look things up when needed. That's not a weakness. That's just practical.

The `git commit` and branch basics are easy enough. But then you need to undo a merge, recover a lost commit with `git reflog`, or figure out the difference between `git fetch` and `git pull`, and things get tricky fast. This guide covers the full workflow: `git init` and `git clone`, then staging, committing, branching, merging, rebasing, and working with remotes on GitHub or GitLab.

### What is a Git cheat sheet

A git cheat sheet is a condensed reference of the most common git commands, grouped by workflow stage so you can find what you need without digging through the full documentation. It's not a replacement for learning git. It's a practical tool for when you already know what you need to do but can't remember the exact syntax.

Git adoption rose from 87.1% in 2016 to 93.87% by 2025 (RhodeCode), making it by far the most widely used version control system in professional software development.

| Use case | Who benefits most |
| --- | --- |
| Daily workflow commands | Junior developers building habits |
| Branch and merge operations | Mid-level devs on multi-branch projects |
| Recovery and revert commands | Senior devs managing production repos |
| Remote sync (push/pull/fetch) | Teams working across GitHub or GitLab |

The official *Pro Git* book (Scott Chacon and Ben Straub) remains the most comprehensive reference, but it's not something you keep open mid-sprint.

### Setup and configuration

Before running a single `git commit`, Git needs to know who you are. It attaches this identity to every commit.

- `git config --global user.name "Your Name"` sets your display name
- `git config --global user.email "you@example.com"` sets your commit email
- `git config --global core.editor "code --wait"` sets VS Code as your default editor
- `git config --list` shows all active config values

**Authentication:**

- HTTPS: use Git Credential Manager to cache credentials locally
- SSH: generate a key with `ssh-keygen -t ed25519 -C "you@example.com"`, then add the public key to GitHub

50% of developers have run into SSH key or authentication issues at some point (Hutte, 2024). Getting this right upfront saves a lot of `Permission denied` errors later.

`git config --global init.defaultBranch main` makes `main` the default branch instead of `master`. Most teams now expect `main`.

### Initializing and cloning

Two ways to start: create a new repository locally, or copy an existing one from a remote.

`git init` creates a `.git` folder in the current directory. `git init my-project` creates a new folder with Git already initialized. After init, connect it to a remote:

```bash
git remote add origin https://github.com/user/repo.git
git branch -M main
git push -u origin main
```

`git clone <url>` copies the full remote repository, including all branches, tags and history. Variations:

- `git clone <url> folder-name` clones into a custom directory
- `git clone --depth 1 <url>` shallow clone with only the latest commit (faster for large repos)
- `git clone --branch develop <url>` clones and checks out a specific branch

GitHub hosts over 630 million repositories as of 2025 (CoinLaw). Once cloned, the remote is named `origin` automatically; verify with `git remote -v`.

### Staging, committing and tracking changes

This is the core daily loop: stage changes, commit them with a message, repeat.

| State | What it means |
| --- | --- |
| Working directory | Files you've changed but not staged |
| Staging area (index) | Changes marked for the next commit |
| Repository | Committed history |

`git status` shows where each changed file sits across these three states. `git add <file>` stages one file, `git add .` stages everything in the current directory, and `git add -p` (patch mode) lets you stage specific chunks so commits stay focused.

- `git commit -m "your message"` creates a commit with an inline message
- `git commit --amend` rewrites the last commit (message or staged content)
- `git commit --amend --no-edit` amends without changing the message

80% of senior developers recommend committing frequently with small, incremental changes (Hutte, 2024). It keeps history readable and makes `git bisect` actually usable.

`git diff` shows unstaged changes. `git diff --staged` shows what's about to be committed. Run both before you commit.

### How to undo changes

**Discard working directory changes:**

- `git restore <file>` discards unstaged changes to one file
- `git restore .` discards all unstaged changes (permanent)

**Unstage files:**

- `git restore --staged <file>` moves a file from staging back to the working directory
- This replaces the older `git reset HEAD <file>`, though both still work

**Undo commits:**

- `git reset --soft HEAD~1` undoes the last commit but keeps changes staged
- `git reset --mixed HEAD~1` undoes the last commit and unstages changes (default)
- `git reset --hard HEAD~1` undoes the commit and deletes the changes entirely

`git revert <commit>` creates a new commit that reverses a previous one without rewriting history. It's the safe option on shared branches. 70% of developers have run a git command without fully understanding what it would do (Hutte, 2024); `git reset --hard` is one of the most dangerous to misuse.

### Branches

Every feature, bug fix or experiment should live on its own branch.

- `git branch` lists local branches; `git branch -a` adds remote ones; `git branch -r` shows only remote-tracking branches
- `git switch -c feature/login` creates and switches (modern); `git checkout -b feature/login` is the older equivalent
- `git branch -m old-name new-name` renames locally; `git branch -d` deletes a merged branch, `-D` force-deletes
- `git push origin --delete branch-name` removes the branch from the remote

GitHub reached over 150 million developers by 2025, with over 5 billion contributions in 2024 (electroiq). 45% of developers have had work affected by a colleague's force push to a shared branch (Hutte, 2024), which is why protecting `main` and `develop` is standard practice.

### Merging vs rebasing

Both bring branch changes together, but they write very different histories.

`git merge feature/login` integrates `feature/login` into the current branch.

- **Fast-forward merge:** no new commit; HEAD just moves forward (no divergence)
- **Three-way merge:** creates a merge commit to combine diverged histories
- `git merge --no-ff` forces a merge commit even when fast-forward is possible

Nearly 90% of developers have faced merge conflicts (Hutte, 2024), and they consume an estimated 10-20% of developer time in collaborative projects.

```bash
# After git merge reports conflicts:
git status                    # see which files conflict
# Edit files to resolve the markers
git add <resolved-file>
git merge --continue
```

`git rebase main` replays your commits on top of `main`, creating a linear history.

- **Merge:** preserves full branch context; better for shared branches
- **Rebase:** cleaner linear history; better for local feature branches before merging

`git rebase -i HEAD~3` opens interactive rebase for the last 3 commits, where you can squash, reword, reorder or drop commits. About 55% of developers find rebase error-prone (Hutte, 2024): rebase only local branches you haven't pushed, or use `git push --force-with-lease` when you push a rebased branch.

`git cherry-pick <commit>` applies one specific commit onto the current branch, which is useful for backporting a fix.

### Remotes

75% of developers run `git fetch` or `git pull` at least once a day (Hutte, 2024).

| Command | What it does | When to use |
| --- | --- | --- |
| `git remote -v` | Lists remotes with URLs | Verify origin setup |
| `git fetch origin` | Downloads without merging | Check changes before merging |
| `git pull origin main` | Fetch + merge in one step | Quick sync on trusted branches |
| `git push origin main` | Uploads local commits | After committing locally |
| `git push --force-with-lease` | Force push with safety check | After rebasing a branch |

**fetch vs pull:** `git fetch` downloads new commits, branches and tags but leaves your working directory and local branches untouched. `git pull` runs `git fetch` followed by a merge (or a rebase, if configured). `git pull --rebase` replays your local commits on top of the fetched ones instead of creating a merge commit; most teams prefer it.

`git push -u origin feature/login` pushes and sets the upstream, so later `git push` needs no arguments. `git push --force-with-lease` rejects the push if the remote has commits you haven't seen, so you can't overwrite someone else's work by accident.

Only 30% of developers regularly prune stale remote-tracking branches with `git remote prune origin` (Hutte, 2024). Running it now and then keeps `git branch -r` clean.

### Log and history

- `git log` full log; `git log --oneline` one commit per line
- `git log --oneline --graph --decorate` ASCII branch visualization
- `git log --author="Alice"` filter by contributor
- `git log --since="2024-01-01" --until="2024-06-30"` filter by date range
- `git log -- path/to/file` commits that touched one file

92% of Git projects enforce code review before merging (Hutte, 2024), so reading history is a practical skill. `git show <commit>` displays one commit's diff and metadata. `git diff main..feature/login` compares two branches.

`git blame <file>` shows the last commit that changed each line, and `git blame -L 20,40 <file>` limits it to a range. Around 40% of developers use blame to trace changes (Hutte, 2024). `git shortlog -sn` summarizes commits per author.

### Stash

Stash is for when you're mid-task and need to switch branches without committing half-finished work. About 52% of developers use `git stash` regularly (Hutte, 2024), but 28% have lost work because of confusion between `pop` and `apply`.

- `git stash` saves staged and unstaged changes and resets the working directory to the last commit
- `git stash push -m "WIP: login form validation"` saves with a label
- `git stash pop` applies the most recent stash **and removes it**
- `git stash apply stash@{2}` applies a specific stash **and keeps it**
- `git stash show -p` previews the latest stash's diff
- `git stash -u` (`--include-untracked`) also stashes new, untracked files

If you're unsure whether an apply worked cleanly, use `apply` first and `drop` it manually after confirming. Stashes are a stack; the newest is always `stash@{0}`.

### Tags, cherry-pick, bisect and reflog

Tags mark specific commits as significant, usually releases. Unlike branches, they don't move.

| Tag type | Command | Use case |
| --- | --- | --- |
| Lightweight | `git tag v1.0.0` | Quick local marker |
| Annotated | `git tag -a v1.0.0 -m "Release 1.0"` | Production releases, includes metadata |
| Push to remote | `git push origin v1.0.0` | Share a tag with the team |
| Push all tags | `git push origin --tags` | Sync all local tags |

Name tags with semantic versioning: `MAJOR.MINOR.PATCH`.

**Cherry-pick** is for when a fix lands on `main` and you need it in `hotfix/v2` without merging everything else: `git cherry-pick a1b2c3d`.

**Bisect** binary-searches history for the commit that introduced a bug. Only about 15% of developers have used it (Hutte, 2024), yet on hundreds of commits it finds the culprit in around 7 steps. The Linux kernel project uses `git bisect` as a standard debugging step (CommandLinux, 2025).

**Reflog** records every time HEAD moved, including resets and branch switches. After an accidental `git reset --hard`, `git reflog` shows the commit hash from before the reset; restore it with `git checkout -b recovery-branch <hash>`.

**Clean** removes untracked files: `git clean -n` (dry run), `git clean -fd` (files and directories), `git clean -fdx` (also ignored files).

## FAQ

### What is the most useful git command to know?

`git status`. It shows your working directory state, staged changes and untracked files at a glance. Check it before every commit so you don't stage the wrong files.

### What is the difference between git fetch and git pull?

`git fetch` downloads remote changes without touching your working directory. `git pull` fetches and immediately merges. Use fetch when you want to review changes first, and pull when you're ready to sync.

### How do I undo the last git commit without losing my changes?

Run `git reset --soft HEAD~1` to move the commit back to staged. Use `git reset --mixed HEAD~1` if you want the changes unstaged instead. Both are safe on local branches.

### What does git stash do?

It temporarily saves uncommitted changes and reverts your working directory to the last commit. Use it when switching branches mid-task, then bring the work back with `git stash pop` or `git stash apply`.

### How do I resolve a git merge conflict?

Open the conflicting file and find the `<<<<<<<`, `=======` and `>>>>>>>` markers. Keep the correct version, remove all markers, run `git add` on the file, and finish with `git merge --continue`.

### What is the difference between git merge and git rebase?

Both integrate branch changes. `git rebase` rewrites history into a linear sequence, while `git merge` preserves the branch context with a merge commit. Rebase local feature branches; merge shared ones.

### How do I delete a local and remote branch in git?

`git branch -d branch-name` deletes it locally (`-D` if unmerged). `git push origin --delete branch-name` removes it from the remote.

### What does git clone do?

It copies a full remote repository, including all branches, tags and history. The remote is named `origin`. Add a folder name after the URL to clone into a custom directory.

### How do I view the commit history in git?

`git log` for full history, `git log --oneline` for a compact view, `--graph --decorate` to visualize branches. Filter with `--author="Name"`, `--since` and `--until`.

### What is git reflog and when should I use it?

`git reflog` records every movement of HEAD, including resets and branch switches. Use it after an accidental `git reset --hard` to find the lost commit hash. It's an undo log for your local repository.

### What is the difference between HEAD~ and HEAD^?

`HEAD~2` walks two commits back along first parents. `HEAD^2` means the *second parent* of a merge commit. For ordinary commits, `HEAD~1` and `HEAD^` are the same.

### Should I use git switch/restore or git checkout?

`git checkout` does two unrelated jobs: switching branches and restoring files. Git 2.23 split these into `git switch` (branches) and `git restore` (files). Both styles still work; the new commands are harder to misuse.

### What does "detached HEAD" mean?

HEAD points directly at a commit instead of a branch, which happens after checking out a tag or SHA. You can look around and even commit, but run `git switch -c new-branch` before switching away or those commits become unreachable (reflog can still find them).
