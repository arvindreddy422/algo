import type { CheatSheet } from "@/lib/cheatsheets/types";

export const gitSheet: CheatSheet = {
  slug: "git",
  title: "Git Cheat Sheet",
  subtitle: "Every Git command, flag and workflow pattern, searchable and copy-ready.",
  guideFile: "git-guide.md",
  sections: [
    {
      id: "setup",
      title: "Setup & Configuration",
      quick: [
        ["Set username", "git config --global user.name"],
        ["Init new repo", "git init"],
        ["Clone a repo", "git clone <url>"],
        ["View all config", "git config --list"],
      ],
      groups: [
        {
          title: "Identity & Editor",
          snippets: [
            {
              title: "Set global username and email",
              code: `git config --global user.name "Your Name"
git config --global user.email "you@example.com"`,
            },
            {
              title: "Set default editor",
              code: `git config --global core.editor "code --wait"  # VS Code
git config --global core.editor "vim"`,
            },
            {
              title: "Set default branch name",
              code: `git config --global init.defaultBranch main`,
            },
            {
              title: "View config settings",
              code: `git config --list               # all settings (classic)
git config list                 # same, Git 2.46+ subcommand
git config --list --show-origin  # with file paths
git config user.name             # single value (classic)
git config get user.name         # same, Git 2.46+`,
              note: "Git 2.46 added list/get/set/unset subcommands. Older flags still work everywhere.",
            },
            {
              title: "Config scopes: system, global, local",
              code: `git config --system   # /etc/gitconfig - all users
git config --global   # ~/.gitconfig - current user
git config --local    # .git/config - this repo (default)
# local overrides global overrides system`,
            },
            {
              title: "Useful global aliases",
              code: `git config --global alias.st status
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.sw switch
git config --global alias.lg "log --oneline --graph --all"`,
            },
            {
              title: "Edit or remove config values",
              added: true,
              code: `git config --global --edit          # open ~/.gitconfig in editor
git config --global --unset alias.co  # remove a key (classic)
git config unset --global alias.co    # same, Git 2.46+
git config --get-regexp alias          # list all aliases
git config get --regexp alias          # same, Git 2.46+`,
            },
            {
              title: "Helpful defaults for daily work",
              added: true,
              code: `git config --global pull.rebase true          # pull = fetch + rebase
git config --global push.autoSetupRemote true # first push sets upstream (2.37+)
git config --global fetch.prune true          # prune stale refs on fetch
git config --global rebase.autoStash true     # stash/unstash around rebase
git config --global diff.colorMoved zebra     # highlight moved lines
git config --global merge.conflictStyle zdiff3 # show base in conflict markers
git config --global push.default current      # push current branch by name`,
            },
            {
              title: "Conditional config (per machine / work)",
              added: true,
              code: `# ~/.gitconfig
[includeIf "gitdir:~/work/"]
  path = ~/.gitconfig-work
[includeIf "gitdir:~/personal/"]
  path = ~/.gitconfig-personal
# Then put different user.email / signingkey in each file`,
              note: "Useful when work and personal GitHub accounts need different identity or SSH keys.",
            },
            {
              title: "Line endings across OSes",
              added: true,
              code: `git config --global core.autocrlf input  # macOS / Linux
git config --global core.autocrlf true   # Windows
# Or enforce per repo in .gitattributes:  * text=auto eol=lf`,
            },
            {
              title: "Get help for any command",
              added: true,
              code: `git help commit        # full manual page
git commit -h           # short usage summary
git help -g             # list concept guides`,
            },
          ],
        },
        {
          title: "Authentication",
          snippets: [
            {
              title: "SSH key for GitHub / GitLab",
              added: true,
              code: `ssh-keygen -t ed25519 -C "you@example.com"
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
cat ~/.ssh/id_ed25519.pub      # paste into GitHub → Settings → SSH keys
ssh -T git@github.com          # test the connection`,
              note: "Fixes most 'Permission denied (publickey)' errors.",
            },
            {
              title: "Cache HTTPS credentials",
              added: true,
              code: `# Preferred: Git Credential Manager (cross-platform, OAuth / PAT)
git config --global credential.helper manager
# Short-lived in-memory cache (no disk)
git config --global credential.helper cache
git config --global credential.helper "cache --timeout=3600"
# Plain-text file (legacy / last resort)
git config --global credential.helper store`,
              warn: "credential.helper store saves tokens unencrypted in ~/.git-credentials. Prefer manager or SSH.",
              note: "On Linux, install git-credential-manager. Older docs mention manager-core — that name was renamed to manager.",
            },
            {
              title: "Switch a remote from HTTPS to SSH",
              added: true,
              code: `git remote set-url origin git@github.com:user/repo.git
# GitHub also supports SSH over HTTPS port 443 if 22 is blocked:
# Host github.com → Hostname ssh.github.com, Port 443 in ~/.ssh/config`,
            },
          ],
        },
        {
          title: "Init & Clone",
          snippets: [
            {
              title: "Initialize a new repository",
              code: `git init               # in current directory
git init my-project    # create new directory
git init --initial-branch=main   # set branch name at create time (2.28+)`,
            },
            {
              title: "Connect a new repo to a remote",
              code: `git remote add origin https://github.com/user/repo.git
git branch -M main
git push -u origin main
# Or with GitHub CLI:
# gh repo create my-project --source=. --private --push`,
            },
            {
              title: "Clone a repository",
              code: `git clone <url>
git clone <url> my-folder     # into specific folder
git clone --depth 1 <url>     # shallow clone (faster)
git clone --branch dev <url>  # clone specific branch
git clone --recurse-submodules <url>  # with submodules`,
            },
            {
              title: "Partial clone & unshallow",
              added: true,
              code: `git clone --filter=blob:none <url>   # history now, file contents on demand
git clone --filter=tree:0 <url>      # even leaner (treeless) clone
git clone --single-branch <url>      # only one branch
git clone --shallow-submodules --recurse-submodules <url>
git fetch --unshallow                # turn a shallow clone into a full one`,
              note: "Partial clones are the modern default for huge monorepos. Prefer them over --depth 1 when you still need history.",
            },
          ],
        },
      ],
    },
    {
      id: "staging",
      title: "Staging & Status",
      quick: [
        ["What's changed?", "git status"],
        ["Stage everything", "git add ."],
        ["Stage interactively", "git add -p"],
        ["Review staged changes", "git diff --staged"],
      ],
      groups: [
        {
          title: "Status & Diff",
          snippets: [
            {
              title: "Check working tree status",
              code: `git status
git status -s      # short format
git status -sb     # short + branch info`,
            },
            {
              title: "Diff - what's changed",
              code: `git diff              # unstaged changes
git diff --staged    # staged changes
git diff HEAD         # all changes vs last commit
git diff main..feature # between branches
git diff --stat      # summary of files changed
git diff --word-diff # word-level changes`,
            },
            {
              title: "More diff variations",
              added: true,
              code: `git diff --name-only main        # just file names
git diff --name-status main      # A/M/D per file
git diff main...feature          # changes since branches diverged
git diff HEAD~3 -- src/app.js    # one file vs 3 commits ago
git difftool                     # open in configured diff tool`,
              note: "Two dots compare tips; three dots compare against the merge base.",
            },
            {
              title: "List tracked files",
              code: `git ls-files                  # all tracked files
git ls-files --others --exclude-standard  # untracked
git ls-files -m               # modified files`,
            },
          ],
        },
        {
          title: "Adding & Removing Files",
          snippets: [
            {
              title: "Stage files",
              code: `git add file.txt         # specific file
git add .                # all changes in current dir
git add -A               # all changes in repo
git add src/             # entire directory`,
            },
            {
              title: "Interactive staging - stage hunks",
              code: `git add -p          # patch: choose hunks interactively
git add -i          # interactive menu
# In patch mode: y=yes, n=no, s=split, q=quit, ?=help`,
            },
            {
              title: "Intent to add (stage new files for diffing)",
              code: `git add --intent-to-add new-file.txt
# Registers the file so git diff shows it as all-new
# without actually staging its content yet`,
            },
            {
              title: "Unstage files (keep changes)",
              code: `git restore --staged file.txt   # preferred since Git 2.23
git reset HEAD file.txt           # classic equivalent
git restore --staged --worktree file.txt  # unstage AND discard`,
            },
            {
              title: "Discard working tree changes",
              code: `git restore file.txt    # discard changes in file (preferred)
git checkout -- file.txt # classic equivalent
git restore .           # discard all unstaged changes`,
              warn: "Discarded unstaged changes cannot be recovered",
            },
            {
              title: "Remove / rename tracked files",
              code: `git rm file.txt           # delete file and stage removal
git rm --cached file.txt  # untrack but keep file on disk
git mv old.txt new.txt    # rename (stage automatically)`,
            },
            {
              title: "Interactively unstage or discard hunks",
              added: true,
              code: `git restore -p file.txt            # discard chosen hunks
git restore --staged -p file.txt   # unstage chosen hunks
git commit -p                      # pick hunks while committing`,
            },
          ],
        },
        {
          title: ".gitignore",
          snippets: [
            {
              title: "Common .gitignore patterns",
              lang: "plaintext",
              code: `node_modules/
.env
*.log
*.pyc
!important.log   # negate (don't ignore this)
**/temp/         # in any directory`,
            },
            {
              title: "Search within tracked files",
              code: `git grep "TODO"                   # search working tree
git grep "function" HEAD~5        # search at a commit
git grep -n "pattern"             # show line numbers
git grep -l "TODO"               # filenames only
git grep -i "fixme"              # case-insensitive`,
              note: "Faster than grep for Git repos - respects .gitignore",
            },
            {
              title: "Stop tracking an already-tracked file",
              code: `git rm --cached .env
# Then add .env to .gitignore and commit`,
            },
            {
              title: "Global ignore file (all repos)",
              code: `git config --global core.excludesFile ~/.gitignore_global
# Add patterns: .DS_Store, Thumbs.db, *.swp`,
            },
            {
              title: "Why is this file ignored?",
              added: true,
              code: `git check-ignore -v path/to/file   # shows the matching rule + file
git status --ignored               # list ignored files
echo "secret.txt" >> .git/info/exclude  # local-only ignore, never committed`,
            },
          ],
        },
      ],
    },
    {
      id: "committing",
      title: "Committing",
      quick: [
        ["Quick commit", 'git commit -m "message"'],
        ["Stage tracked + commit", 'git commit -am "message"'],
        ["Fix last commit", "git commit --amend --no-edit"],
        ["Show last commit", "git show HEAD"],
      ],
      groups: [
        {
          title: "Creating Commits",
          snippets: [
            {
              title: "Commit staged changes",
              code: `git commit -m "feat: add login page"
git commit              # opens editor`,
            },
            {
              title: "Stage all tracked files and commit",
              code: `git commit -am "fix: correct typo in header"
# -a stages modified tracked files (not new untracked)`,
            },
            {
              title: "Amend the last commit",
              code: `git commit --amend -m "new message"   # change message
git commit --amend --no-edit           # add staged files, keep message`,
              warn: "Only amend commits not yet pushed - rewrites history",
            },
            {
              title: "Conventional commit format",
              code: `git commit -m "feat(auth): add OAuth login"
git commit -m "fix(api): handle null response"
git commit -m "docs: update README"
git commit -m "chore!: breaking change"`,
            },
            {
              title: "Empty commit (trigger CI)",
              code: `git commit --allow-empty -m "chore: trigger CI"`,
            },
            {
              title: "Fixup commits + autosquash",
              added: true,
              code: `git commit --fixup abc1234          # marks a fix for abc1234
git rebase -i --autosquash main     # folds fixups into their targets
git config --global rebase.autoSquash true`,
              note: "Clean way to address review comments before merging.",
            },
            {
              title: "Commit with multi-line message / trailers",
              added: true,
              code: `git commit -m "feat: add search" -m "Longer body explaining why."
git commit -s -m "fix: typo"        # adds Signed-off-by trailer
git commit -m "feat: x" --trailer "Co-authored-by: Ana <ana@x.io>"`,
            },
            {
              title: "Override author or date",
              added: true,
              code: `git commit --author="Ana <ana@example.com>" -m "msg"
git commit --date="2026-01-01T10:00:00" -m "msg"
git commit --amend --reset-author --no-edit   # use current identity`,
            },
            {
              title: "See the diff while writing the message",
              added: true,
              code: `git commit -v    # shows staged diff in the editor`,
            },
          ],
        },
        {
          title: "Inspecting Commits",
          snippets: [
            {
              title: "Show a commit",
              code: `git show              # last commit
git show HEAD         # last commit (explicit)
git show abc1234      # specific commit
git show HEAD~2       # two commits ago
git show --stat       # files changed only`,
            },
            {
              title: "Show a file at a given commit",
              added: true,
              code: `git show HEAD~3:src/app.js           # print file as it was
git show main:README.md > old.md     # save old version`,
            },
            {
              title: "Resolve a commit SHA from any ref",
              code: `git rev-parse HEAD           # full SHA of HEAD
git rev-parse --short HEAD   # abbreviated SHA
git rev-parse main           # SHA of branch tip
git rev-parse --abbrev-ref HEAD  # current branch name`,
              note: "Useful in scripts: BRANCH=$(git rev-parse --abbrev-ref HEAD)",
            },
          ],
        },
      ],
    },
    {
      id: "branching",
      title: "Branching",
      quick: [
        ["Create + switch branch", "git switch -c <name>"],
        ["List branches", "git branch"],
        ["Switch branch", "git switch main"],
        ["Delete branch", "git branch -d <name>"],
      ],
      groups: [
        {
          title: "Create, Switch & List",
          snippets: [
            {
              title: "List branches",
              code: `git branch             # local branches
git branch -r          # remote tracking branches
git branch -a          # all branches
git branch -v          # with last commit info
git branch --merged    # merged into current
git branch --no-merged # not yet merged`,
            },
            {
              title: "Create and switch branches",
              code: `git switch -c feature/login   # create + switch (preferred since 2.23)
git checkout -b feature/login  # classic equivalent (still works)
git switch main               # switch branch
git switch -                  # return to previous branch
git switch --guess feature    # create local from origin/feature if missing`,
              note: "Prefer git switch for branches and git restore for files. git checkout still does both and is easy to misuse.",
            },
            {
              title: "Rename and delete branches",
              code: `git branch -m new-name           # rename current branch
git branch -m old-name new-name  # rename another branch
git branch -d feature/done      # safe delete (merged)
git branch -D feature/abandon   # force delete`,
              warn: "-D discards all unmerged commits permanently",
            },
            {
              title: "Create branch from specific commit or tag",
              code: `git switch -c hotfix abc1234
git switch -c release-1.0 v1.0`,
            },
            {
              title: "Rename a branch on the remote too",
              added: true,
              code: `git branch -m old-name new-name
git push origin -u new-name
git push origin --delete old-name`,
            },
            {
              title: "Upstream (tracking) branches",
              added: true,
              code: `git branch -vv                          # show upstream + ahead/behind
git branch -u origin/feature            # set upstream for current branch
git switch -c feature origin/feature    # local branch tracking remote
git switch feature                      # auto-tracks origin/feature if unique`,
            },
            {
              title: "Detached HEAD",
              added: true,
              code: `git switch --detach abc1234   # look around at an old commit
git switch -c keep-this        # save work done while detached`,
              note: "Commits made in detached HEAD are lost unless you create a branch.",
            },
            {
              title: "Sort and filter branches",
              added: true,
              code: `git branch --sort=-committerdate       # most recent first
git branch --list "feature/*"          # pattern
git for-each-ref --sort=-committerdate refs/heads --format="%(refname:short) %(committerdate:relative)"`,
            },
          ],
        },
      ],
    },
    {
      id: "merging",
      title: "Merging & Rebasing",
      quick: [
        ["Merge branch", "git merge <branch>"],
        ["Merge with commit", "git merge --no-ff"],
        ["Rebase onto main", "git rebase main"],
        ["Interactive rebase", "git rebase -i HEAD~3"],
      ],
      groups: [
        {
          title: "Merge",
          snippets: [
            {
              title: "Merge a branch",
              code: `git merge feature/login             # fast-forward if possible
git merge --no-ff feature/login     # always create merge commit
git merge --squash feature/login   # squash all commits to one
git merge --ff-only feature/login  # abort if not fast-forward`,
            },
            {
              title: "Merge strategy options (ours / theirs)",
              code: `git merge -X ours feature    # conflicts: prefer our version
git merge -X theirs feature  # conflicts: prefer their version
# Note: -X is the conflict resolution strategy,
# not the same as --strategy=ours (which ignores theirs entirely)`,
            },
            {
              title: "Resolve merge conflicts",
              code: `git status            # see conflicted files
# Edit files to resolve, then:
git add file.txt      # mark resolved
git commit            # complete the merge (or: git merge --continue)
# Or abort:
git merge --abort`,
            },
            {
              title: "Conflict markers explained",
              added: true,
              lang: "plaintext",
              code: `<<<<<<< HEAD
your version (current branch)
||||||| base                      # only with merge.conflictStyle=diff3/zdiff3
common ancestor
=======
their version (branch being merged)
>>>>>>> feature/login`,
              note: "Delete all markers and keep the correct code, then git add the file.",
            },
            {
              title: "Pick one side for a whole file",
              added: true,
              code: `git checkout --ours file.txt     # keep current branch version
git checkout --theirs file.txt   # keep incoming version
git add file.txt
git config --global merge.conflictStyle zdiff3   # show base in markers
git mergetool                                    # open a merge tool`,
              note: "During a rebase, ours/theirs are swapped: ours = the branch you rebase onto.",
            },
            {
              title: "Revert a merge commit",
              code: `git revert -m 1 abc1234
# -m 1 means: keep parent 1 (the branch you merged into)
# -m 2 would keep parent 2 (the branch you merged in)`,
            },
          ],
        },
        {
          title: "Rebase",
          snippets: [
            {
              title: "Rebase current branch onto main",
              code: `git rebase main
git rebase --continue   # after resolving conflict
git rebase --abort      # cancel
git rebase --skip       # drop the conflicting commit`,
              note: "Reapplies commits on top of main - creates linear history",
            },
            {
              title: "Interactive rebase - rewrite history",
              code: `git rebase -i HEAD~3   # last 3 commits
# In editor, change 'pick' to:
#   r / reword  - change commit message
#   s / squash  - meld into previous
#   f / fixup   - squash, discard message
#   d / drop    - remove commit
#   e / edit    - pause to amend
#   b / break   - stop here for inspection
#   x / exec    - run a shell command (e.g. tests)
# Reorder lines to reorder commits
# Save and close editor to execute`,
            },
            {
              title: "Rebase --onto a different base",
              code: `git rebase --onto main old-base feature
# Moves commits from feature NOT in old-base onto main`,
            },
            {
              title: "Rebase helpers",
              added: true,
              code: `git rebase --autostash main            # stash dirty tree, rebase, unstash
git rebase -i --root                   # rewrite from the very first commit
git rebase -i main --exec "npm test"   # run tests after every commit
git rebase --update-refs main          # also move stacked branches`,
            },
            {
              title: "Undo a finished rebase",
              added: true,
              code: `git reset --hard ORIG_HEAD     # right after the rebase
git reflog                      # or find the pre-rebase SHA
git reset --hard HEAD@{5}`,
            },
          ],
        },
        {
          title: "Cherry-pick",
          snippets: [
            {
              title: "Apply commits from another branch",
              code: `git cherry-pick abc1234                 # single commit
git cherry-pick abc1234 def5678         # multiple commits
git cherry-pick abc1234..def5678       # range (exclusive start)
git cherry-pick -n abc1234             # apply but don't commit
git cherry-pick --continue / --abort`,
            },
            {
              title: "Record where a pick came from",
              added: true,
              code: `git cherry-pick -x abc1234        # adds "(cherry picked from commit ...)"
git cherry-pick abc1234^..def5678 # range including abc1234
git cherry-pick -m 1 <merge-sha>  # pick a merge commit`,
            },
          ],
        },
      ],
    },
    {
      id: "remotes",
      title: "Remotes",
      quick: [
        ["List remotes", "git remote -v"],
        ["Fetch changes", "git fetch origin"],
        ["Pull with rebase", "git pull --rebase origin main"],
        ["Push branch + track", "git push -u origin <branch>"],
      ],
      groups: [
        {
          title: "Managing Remotes",
          snippets: [
            {
              title: "View remotes",
              code: `git remote                # list names
git remote -v             # with URLs
git remote show origin   # full info about remote`,
            },
            {
              title: "Add, remove and rename remotes",
              code: `git remote add origin <url>
git remote remove origin
git remote rename origin upstream
git remote set-url origin <new-url>`,
            },
            {
              title: "Inspect a remote without fetching",
              added: true,
              code: `git ls-remote origin              # all refs on the remote
git ls-remote --heads origin      # branches only
git ls-remote --tags origin       # tags only`,
            },
          ],
        },
        {
          title: "Fetch, Pull & Push",
          snippets: [
            {
              title: "Fetch remote changes (don't merge)",
              code: `git fetch origin            # fetch all branches
git fetch --all             # all remotes
git fetch --prune           # remove stale remote refs
# fetch --prune vs remote prune:
# fetch --prune = fetch + cleanup in one step
git remote prune origin    # cleanup only (no fetch)`,
            },
            {
              title: "Pull remote changes",
              code: `git pull                          # fetch + merge
git pull --rebase origin main    # fetch + rebase
git pull --ff-only                # abort if not fast-forward`,
            },
            {
              title: "Push to remote",
              code: `git push origin main
git push -u origin feature/login  # set upstream tracking
git push origin --delete feature/done  # delete remote branch`,
            },
            {
              title: "Force push",
              code: `# Preferred safe rewrite (fails if remote moved since your last fetch)
git push --force-with-lease
# Even safer: also require that remote updates are already in your reflog (2.30+)
git push --force-with-lease --force-if-includes
# Last resort — overwrites remote no matter what
git push --force`,
              warn: "Never use plain --force on shared branches. Prefer --force-with-lease, and add --force-if-includes when available.",
            },
            {
              title: "Push variations",
              added: true,
              code: `git push origin HEAD                 # push current branch, same name
git push origin local:remote-name    # push under a different name
git push --dry-run                   # show what would be pushed
git push --all origin                # every local branch
git push --atomic origin main tag    # all-or-nothing multi-ref push`,
            },
            {
              title: "Ahead / behind check",
              added: true,
              code: `git fetch
git status -sb                             # ## main...origin/main [ahead 2, behind 1]
git rev-list --left-right --count main...origin/main
git log origin/main..main --oneline        # commits not pushed yet`,
            },
            {
              title: "Check out a pull request locally (GitHub)",
              added: true,
              code: `# Modern / simplest (GitHub CLI)
gh pr checkout 123
# Without gh — classic refspec
git fetch origin pull/123/head:pr-123
git switch pr-123
# GitLab equivalent:
# git fetch origin merge-requests/123/head:mr-123`,
              note: "gh is the preferred day-to-day tool when you work on GitHub; the refspec still works everywhere.",
            },
          ],
        },
      ],
    },
    {
      id: "history",
      title: "History & Log",
      quick: [
        ["Visual branch graph", "git log --oneline --graph --all"],
        ["Filter by author/date", "git log --author --since"],
        ["Who changed what", "git blame file.txt"],
        ["Find when code added/removed", 'git log -S "search term"'],
      ],
      groups: [
        {
          title: "git log",
          snippets: [
            {
              title: "Basic log views",
              code: `git log                          # full log
git log --oneline                # one line per commit
git log --oneline --graph --all  # all branches visual
git log --oneline --graph --decorate  # ASCII graph with refs
git log -5                       # last 5 commits
git log -p                       # with diffs (patch)
git log -p -- file.txt           # diffs for specific file`,
            },
            {
              title: "Filter log output",
              code: `git log --author="Alice"
git log --since="2 weeks ago"
git log --since="2024-01-01" --until="2024-06-30"
git log --grep="fix:"              # by commit message
git log --follow -- file.txt     # file history (through renames)
git log -- path/to/file           # commits touching a path
git log --stat                    # files changed per commit
git log main..feature            # commits in feature, not main`,
            },
            {
              title: "Custom log format",
              code: `git log --format="%h %an %s"
# %h=short hash  %H=full hash  %an=author
# %s=subject  %ar=relative date  %d=refs`,
            },
            {
              title: "Pickaxe - find when code was added or removed",
              code: `git log -S "functionName"   # string added/removed
git log -G "regex.*pattern" # regex in diff`,
            },
            {
              title: "More log filters",
              added: true,
              code: `git log --no-merges              # skip merge commits
git log --merges                 # only merge commits
git log --first-parent main      # main-line history only
git log --name-only              # file names per commit
git log -L 10,20:src/app.js      # history of a line range
git log -L :myFunction:src/app.js  # history of a function
git log --all --grep="TODO"      # search all branches`,
            },
            {
              title: "Compare two versions of a branch",
              added: true,
              code: `git range-diff main old-feature new-feature   # before vs after a rebase
git log --left-right --oneline main...feature  # < main only, > feature only`,
            },
          ],
        },
        {
          title: "Blame, Bisect & Refs",
          snippets: [
            {
              title: "git blame - who wrote each line",
              code: `git blame file.txt
git blame -L 10,20 file.txt   # lines 10-20 only
git blame -w file.txt          # ignore whitespace
git blame abc1234 -- file.txt  # at specific commit`,
            },
            {
              title: "Blame past formatting commits",
              added: true,
              code: `git blame -C -M file.txt                       # follow moved/copied lines
echo "<format-commit-sha>" >> .git-blame-ignore-revs
git config blame.ignoreRevsFile .git-blame-ignore-revs`,
            },
            {
              title: "git bisect - binary search for a bug",
              code: `git bisect start
git bisect bad            # current commit is broken
git bisect good v1.2.0    # last known good commit/tag
# Git checks out midpoint, test it, then:
git bisect good           # or git bisect bad
# Repeat until Git finds the first bad commit
git bisect reset          # restore HEAD when done`,
              note: "Hundreds of commits narrow down in about 7 steps.",
            },
            {
              title: "Automate bisect with a test script",
              added: true,
              code: `git bisect start HEAD v1.2.0
git bisect run npm test     # exit 0 = good, non-zero = bad
git bisect log              # show the steps taken
git bisect skip             # current commit can't be tested`,
            },
            {
              title: "Ref syntax",
              lang: "plaintext",
              code: `HEAD        # current commit
HEAD~1      # one commit before HEAD
HEAD^       # first parent (same as HEAD~1)
HEAD^2      # second parent (merge commit)
v1.0        # tag
main@{yesterday}  # where main was yesterday
@{u}        # upstream of current branch
@{-1}       # previously checked-out branch`,
            },
            {
              title: "Name a commit relative to tags",
              added: true,
              code: `git describe              # v1.2.0-5-gabc1234 (5 commits after v1.2.0)
git describe --tags --abbrev=0   # latest tag
git name-rev abc1234      # nearest branch/tag name`,
            },
          ],
        },
      ],
    },
    {
      id: "undoing",
      title: "Undoing Changes",
      quick: [
        ["Safe undo (new commit)", "git revert HEAD"],
        ["Undo commit, keep staged", "git reset --soft HEAD~1"],
        ["Restore file from commit", "git restore --source=HEAD~2"],
        ["Find lost commits", "git reflog"],
      ],
      groups: [
        {
          title: "revert vs reset",
          snippets: [
            {
              title: "git revert - safe undo (creates new commit)",
              code: `git revert HEAD               # undo last commit
git revert abc1234            # undo specific commit
git revert -m 1 abc1234       # revert a merge commit
git revert --no-commit HEAD   # stage the revert, don't commit yet`,
              note: "Safe for shared branches - preserves history",
            },
            {
              title: "Revert a range of commits",
              added: true,
              code: `git revert --no-commit HEAD~3..HEAD
git commit -m "revert: last three commits"`,
            },
            {
              title: "git reset - move HEAD (rewrites history)",
              code: `git reset --soft HEAD~1    # undo commit, keep staged
git reset --mixed HEAD~1   # undo commit + unstage (default)
git reset --hard HEAD~1    # undo commit + discard changes`,
              warn: "--hard permanently discards your working tree changes",
              note: "Only reset commits not yet pushed to shared branches",
            },
            {
              title: "Reset modes at a glance",
              added: true,
              lang: "plaintext",
              code: `            HEAD moves   Index reset   Working tree reset
--soft         yes          no              no
--mixed        yes          yes             no
--hard         yes          yes             yes
--keep         yes          yes             only if safe (aborts on local edits)`,
            },
            {
              title: "Restore a specific file from any commit",
              code: `git restore --source=HEAD~2 -- file.txt
git restore --source=abc1234 -- src/app.js
# Restores the file without moving HEAD`,
              note: "Use this instead of git reset when you only want one file back",
            },
            {
              title: "Legacy checkout equivalents",
              added: true,
              code: `git checkout -- file.txt          # = git restore file.txt
git checkout abc1234 -- file.txt  # = git restore --source=abc1234 --staged --worktree file.txt`,
            },
            {
              title: "Fix a commit on the wrong branch",
              added: true,
              code: `git switch -c correct-branch   # new branch keeps the commit
git switch main
git reset --hard HEAD~1        # remove it from main`,
            },
          ],
        },
        {
          title: "Reflog & Clean",
          snippets: [
            {
              title: "Recover lost commits with reflog",
              code: `git reflog                   # full history of HEAD movements
git reflog show main         # reflog for specific branch
git reflog list              # list refs that have a reflog (Git 2.45+)
# Find the SHA, then restore:
git switch -c recovered abc1234
git reset --hard abc1234`,
              note: "Reflog entries kept ~90 days by default",
            },
            {
              title: "Recover a deleted branch",
              added: true,
              code: `git reflog | grep "feature/x"     # find its last SHA
git branch feature/x abc1234`,
            },
            {
              title: "Clean untracked files",
              code: `git clean -n      # dry run - show what would be removed
git clean -f      # remove untracked files
git clean -fd     # also remove untracked directories
git clean -fdx    # also remove ignored files
git clean -i      # interactive`,
              warn: "Always run -n first - git clean cannot be undone",
            },
          ],
        },
      ],
    },
    {
      id: "stash",
      title: "Stash",
      quick: [
        ["Stash changes", "git stash"],
        ["Restore + drop stash", "git stash pop"],
        ["List stashes", "git stash list"],
        ["Named stash", 'git stash push -m "name"'],
      ],
      groups: [
        {
          title: "Stash Operations",
          snippets: [
            {
              title: "Save and restore stash",
              code: `git stash                         # save tracked changes
git stash push -u                 # include untracked files
git stash push -m "wip: login"   # with description
git stash pop                      # restore latest + remove stash
git stash apply                    # restore latest, keep stash
git stash apply stash@{2}          # restore specific stash`,
              note: "pop removes the stash after applying; apply keeps it. Stashes are a stack - newest is stash@{0}.",
            },
            {
              title: "Inspect and manage stashes",
              code: `git stash list
git stash show -p          # diff for latest
git stash show stash@{1}   # specific stash
git stash drop stash@{0}   # delete one stash
git stash clear             # delete all stashes`,
            },
            {
              title: "Create a branch from a stash",
              code: `git stash branch wip-feature stash@{0}
# Creates branch, checks it out, applies + drops stash`,
            },
            {
              title: "Stash only specific files",
              code: `git stash push -m "partial" file1.js file2.css`,
            },
            {
              title: "Finer-grained stashing",
              added: true,
              code: `git stash push -p              # choose hunks interactively
git stash push --keep-index    # stash, but leave staged changes in place
git stash push --staged        # stash only what is staged
git stash push -a              # include ignored files too`,
            },
            {
              title: "Recover a dropped stash",
              added: true,
              code: `git fsck --unreachable | grep commit   # find dangling stash commits
git stash apply <sha>`,
            },
          ],
        },
      ],
    },
    {
      id: "tags",
      title: "Tags",
      quick: [
        ["Lightweight tag", "git tag v1.0.0"],
        ["Annotated tag", 'git tag -a v1.0.0 -m "..."'],
        ["Push all tags", "git push origin --tags"],
        ["List tags by pattern", 'git tag -l "v1.*"'],
      ],
      groups: [
        {
          title: "Creating & Managing Tags",
          snippets: [
            {
              title: "Lightweight vs annotated tags",
              code: `git tag v1.0.0                              # lightweight
git tag -a v1.0.0 -m "Release 1.0.0"     # annotated (preferred)
git tag -a v0.9.0 abc1234 -m "Backfill"  # tag a past commit`,
              note: "Use semantic versioning: MAJOR.MINOR.PATCH",
            },
            {
              title: "List, show and delete tags",
              code: `git tag                  # list all tags
git tag -l "v1.*"        # filter by pattern
git show v1.0.0          # show tag details
git tag -d v1.0.0        # delete local tag
git push origin v1.0.0          # push one tag
git push origin --tags          # push all tags
git push origin --delete v1.0.0 # delete remote tag`,
            },
            {
              title: "Checkout a tag (detached HEAD)",
              code: `git switch --detach v1.0.0  # preferred (Git 2.23+)
git checkout v1.0.0         # classic equivalent
git switch -c hotfix/1.0.1  # branch from here to keep commits`,
            },
            {
              title: "Sort, sign and move tags",
              added: true,
              code: `git tag --sort=-v:refname            # newest version first
git tag -s v1.0.0 -m "Signed release" # GPG-signed tag
git tag -v v1.0.0                    # verify signature
git tag -f v1.0.0 abc1234            # move a tag (avoid once pushed)
git push --follow-tags               # push commits + their annotated tags`,
            },
          ],
        },
      ],
    },
    {
      id: "power",
      title: "Power Commands",
      quick: [
        ["Search tracked files", 'git grep "TODO"'],
        ["Multiple checkouts", "git worktree add"],
        ["Current branch name", "git rev-parse --abbrev-ref HEAD"],
        ["Search all history", "git log --all --grep"],
      ],
      groups: [
        {
          title: "Worktrees, Submodules & Sparse Checkout",
          snippets: [
            {
              title: "git worktree - multiple checkouts of same repo",
              code: `git worktree add ../hotfix hotfix/issue-42
# Work in ../hotfix while main dir stays on main
git worktree list
git worktree remove ../hotfix
git worktree prune             # clean up deleted worktree dirs`,
              note: "Useful for reviewing PRs or hotfixes without stashing",
            },
            {
              title: "Sparse checkout - only fetch specific folders (monorepos)",
              code: `git sparse-checkout init --cone   # cone mode (preferred, default in recent Git)
git sparse-checkout set packages/frontend docs/
git sparse-checkout add packages/api   # add more paths later
git sparse-checkout list          # show active patterns
git sparse-checkout disable       # return to full checkout
# Pair with partial clone for huge repos:
# git clone --filter=blob:none --sparse <url>
# git sparse-checkout set packages/frontend`,
              note: "Cone mode is faster and less error-prone than the old non-cone pattern mode.",
            },
            {
              title: "Submodules - embed a repo inside a repo",
              code: `git submodule add <url> libs/shared
git submodule update --init --recursive
git clone --recurse-submodules <url>
git submodule update --remote   # update to latest
# Prefer git submodule absorbgitdirs after moving submodule folders`,
              note: "For many teams, a monorepo or a package manager beats submodules. Use submodules when you truly need a pinned nested repo.",
            },
            {
              title: "Remove a submodule",
              added: true,
              code: `git submodule deinit -f libs/shared
git rm -f libs/shared
rm -rf .git/modules/libs/shared`,
            },
            {
              title: "Git LFS - large files",
              added: true,
              code: `git lfs install
git lfs track "*.psd"        # writes to .gitattributes
git add .gitattributes
git lfs ls-files`,
            },
          ],
        },
        {
          title: "Scripting & Utilities",
          snippets: [
            {
              title: "rev-parse - resolve any ref to SHA",
              code: `git rev-parse HEAD                   # full SHA
git rev-parse --short HEAD           # short SHA
git rev-parse --abbrev-ref HEAD     # branch name
git rev-parse --show-toplevel       # repo root path
# In scripts:
BRANCH=$(git rev-parse --abbrev-ref HEAD)
SHA=$(git rev-parse --short HEAD)`,
            },
            {
              title: "Find common ancestor of two branches",
              code: `git merge-base main feature/login`,
            },
            {
              title: "Export repo snapshot (no .git folder)",
              code: `git archive --format=zip HEAD -o release.zip
git archive --format=tar.gz v1.0.0 -o v1.0.0.tar.gz`,
            },
            {
              title: "Count commits per author",
              code: `git shortlog -sn
git shortlog -sn --since="30 days ago"`,
            },
            {
              title: "format-patch and am - email-style patch workflow",
              code: `# Create patch files from last 3 commits
git format-patch -3              # produces .patch files
git format-patch main..feature  # range as patches
# Apply a patch file
git am 0001-my-change.patch
git am --signoff *.patch        # with sign-off trailer`,
            },
            {
              title: "Plain diff patches",
              added: true,
              code: `git diff > change.patch
git apply --check change.patch   # test without applying
git apply change.patch`,
            },
            {
              title: "rerere - replay recorded conflict resolutions",
              code: `git config --global rerere.enabled true
# Git now records how you resolve conflicts.
# Next time the same conflict appears (e.g. repeated rebase),
# Git resolves it automatically.
git rerere              # check status
git rerere diff         # show recorded resolution
git rerere forget       # forget a bad resolution`,
            },
            {
              title: "Maintenance and garbage collection",
              code: `git gc                 # compress objects
git gc --aggressive   # thorough (slower)
git prune             # remove unreachable objects
git fsck              # verify integrity
git maintenance start  # schedule background maintenance
git count-objects -vH  # repo size on disk`,
            },
            {
              title: "Sign commits with GPG",
              code: `git config --global user.signingkey <key-id>
git commit -S -m "signed commit"
git config --global commit.gpgsign true
git log --show-signature`,
              note: "Still widely used. Many teams now prefer SSH signing (below) because the key is already on the machine.",
            },
            {
              title: "Sign commits with an SSH key (preferred for most)",
              added: true,
              code: `git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
git config --global tag.gpgsign true
# Tell Git which keys are allowed (local verify):
mkdir -p ~/.config/git
echo "$(git config --get user.email) namespaces=\"git\" $(cat ~/.ssh/id_ed25519.pub)" \\
  >> ~/.config/git/allowed_signers
git config --global gpg.ssh.allowedSignersFile ~/.config/git/allowed_signers
# Also upload the same public key as a Signing Key in GitHub/GitLab settings`,
              note: "SSH signing needs Git 2.34+. Prefer ed25519 over RSA keys.",
            },
            {
              title: "Rewrite history - remove a file from all commits",
              code: `pip install git-filter-repo
git filter-repo --path secrets.txt --invert-paths`,
              warn: "Rewrites all commit SHAs - all contributors must re-clone after this",
            },
            {
              title: "Bundle - move a repo as a single file",
              added: true,
              code: `git bundle create repo.bundle --all
git clone repo.bundle my-repo`,
            },
            {
              title: "Attach notes to commits",
              added: true,
              code: `git notes add -m "Deployed to prod" abc1234
git log --show-notes`,
            },
          ],
        },
        {
          title: "Hooks & Attributes",
          snippets: [
            {
              title: "Client-side hooks",
              added: true,
              code: `ls .git/hooks                       # sample hooks
# pre-commit, commit-msg, pre-push, post-merge, prepare-commit-msg
cat > .git/hooks/pre-commit <<'EOF'
#!/bin/sh
npm run lint
EOF
chmod +x .git/hooks/pre-commit
git commit --no-verify -m "skip hooks once"`,
            },
            {
              title: "Share hooks with the team",
              added: true,
              code: `mkdir .githooks && git config core.hooksPath .githooks`,
              note: "Commit .githooks/ so everyone runs the same checks.",
            },
            {
              title: ".gitattributes",
              added: true,
              lang: "plaintext",
              code: `* text=auto eol=lf        # normalize line endings
*.png binary              # never diff/merge as text
*.lock -diff              # hide noisy diffs
package-lock.json merge=ours
*.psd filter=lfs diff=lfs merge=lfs -text`,
            },
          ],
        },
      ],
    },
    {
      id: "internals",
      title: "Internals",
      added: true,
      quick: [
        ["Object type", "git cat-file -t <sha>"],
        ["Print object", "git cat-file -p <sha>"],
        ["List a tree", "git ls-tree HEAD"],
        ["Hash a file", "git hash-object file.txt"],
      ],
      groups: [
        {
          title: "How Git stores data",
          snippets: [
            {
              title: "The four object types",
              added: true,
              lang: "plaintext",
              code: `blob    file contents (no name)
tree    directory: names → blobs/trees + modes
commit  tree + parent(s) + author + message
tag     annotated tag pointing at an object
# Branches are just files holding a commit SHA`,
            },
            {
              title: "Peek inside objects",
              added: true,
              code: `git cat-file -p HEAD             # the commit object
git cat-file -p HEAD^{tree}      # its root tree
git ls-tree -r HEAD --name-only  # every file in the commit
git hash-object README.md        # SHA a blob would get`,
            },
            {
              title: "Refs on disk",
              added: true,
              code: `cat .git/HEAD                # ref: refs/heads/main
cat .git/refs/heads/main     # commit SHA
git show-ref                 # all refs
git symbolic-ref HEAD        # what HEAD points to`,
            },
            {
              title: "The three trees",
              added: true,
              lang: "plaintext",
              code: `Working directory  →  git add  →  Staging area (index)  →  git commit  →  Repository
                   ←  git restore              ←  git restore --staged`,
            },
          ],
        },
      ],
    },
    {
      id: "workflows",
      title: "Workflows",
      quick: [
        ["Start a feature", "switch -c → push -u"],
        ["Sync with main", "fetch + rebase origin/main"],
        ["Merge a feature", "merge --no-ff → push"],
        ["Create a release", "tag -a → push --tags"],
      ],
      groups: [
        {
          title: "Feature Branch Workflow",
          snippets: [
            {
              title: "Full feature branch lifecycle",
              code: `git switch main
git pull                              # start from latest main
git switch -c feature/my-feature
# ... make changes ...
git add -p                            # review hunks carefully
git commit -m "feat: my feature"
git fetch origin
git rebase origin/main               # rebase onto latest
git push -u origin feature/my-feature
# Open Pull Request → review → merge → delete branch
git branch -d feature/my-feature    # cleanup local`,
            },
          ],
        },
        {
          title: "Hotfix Workflow",
          snippets: [
            {
              title: "Emergency fix on production",
              code: `git switch main
git pull
git switch -c hotfix/issue-42
# ... fix the bug ...
git commit -am "fix: resolve issue 42"
git switch main
git merge --no-ff hotfix/issue-42
git tag -a v1.0.1 -m "Hotfix 1.0.1"
git push origin main --tags
git branch -d hotfix/issue-42`,
            },
          ],
        },
        {
          title: "Undo a Recent Push / Clean Up History",
          snippets: [
            {
              title: "Undo a push to a shared branch",
              code: `# Safe approach: revert the commit
git revert HEAD
git push

# Destructive approach (only if no one else has pulled):
git reset --hard HEAD~1
git push --force-with-lease --force-if-includes`,
              warn: "Force-pushing to shared branches rewrites history for all collaborators",
            },
            {
              title: "Squash and clean before merging a PR",
              code: `git fetch origin
git rebase origin/main         # rebase first
git rebase -i origin/main     # interactive: squash WIP commits
# In editor: squash/fixup all WIP commits into one clean commit
# Write a clear final commit message
git push --force-with-lease --force-if-includes    # rewrite your remote branch`,
            },
          ],
        },
        {
          title: "Syncing a Fork",
          snippets: [
            {
              title: "Keep your fork in sync with upstream",
              code: `# One-time setup
git remote add upstream <original-repo-url>

# Sync regularly
git fetch upstream
git switch main
git rebase upstream/main
git push origin main`,
            },
          ],
        },
        {
          title: "More Workflows",
          snippets: [
            {
              title: "Split the last commit into several",
              added: true,
              code: `git reset HEAD~1        # undo commit, keep changes unstaged
git add -p && git commit -m "part 1"
git add -p && git commit -m "part 2"`,
            },
            {
              title: "Squash a whole branch into one commit",
              added: true,
              code: `git switch feature
git reset --soft $(git merge-base main HEAD)
git commit -m "feat: complete feature"`,
            },
            {
              title: "Trunk-based / short-lived branches",
              added: true,
              code: `git switch -c small-change
git commit -am "feat: small slice"
git pull --rebase origin main
git push -u origin HEAD     # open PR, merge same day`,
            },
          ],
        },
      ],
    },
  ],
};
