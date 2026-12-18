import type { CommandSheetData } from "@/lib/cheatsheets/command";

export const gitSheet: CommandSheetData = {
  kicker: "Git",
  title: "Git cheat sheet",
  subtitle: "The commands a working day actually uses, and the short answers interviews expect.",
  sections: [
    {
      id: "daily",
      title: "Daily loop",
      blurb: "Look, stage the part you mean, commit, push. This is most of Git.",
      rows: [
        { task: "See what changed", command: "git status", note: "git status -sb is the same thing in one line per file." },
        { task: "Diff you have not staged", command: "git diff" },
        { task: "Diff that will be committed", command: "git diff --staged" },
        { task: "Stage one path", command: "git add path/file" },
        {
          task: "Stage hunks",
          command: "git add -p",
          note: "Walks the diff and lets you leave debug prints out of the commit.",
          asked: true,
        },
        {
          task: "Stage everything here",
          command: "git add .",
          note: "From the repo root this matches git add -A. git add -u skips new untracked files.",
        },
        { task: "Commit", command: 'git commit -m "Fix login redirect"' },
        {
          task: "Recent history",
          command: "git log --oneline --graph --decorate -20",
          note: 'Worth an alias: git config --global alias.lg "log --oneline --graph --decorate -20"',
        },
        { task: "Upload your commits", command: "git push" },
      ],
      patterns: [
        {
          title: "A normal change",
          why: "Read the diff before you stage. Commit one reason, then push.",
          code: `git status
git diff
git add -p
git commit -m "Fix login redirect when the session is missing"
git push`,
        },
      ],
    },
    {
      id: "start",
      title: "Start a repo",
      blurb: "Clone is the common case. Init, identity, and ignore are once per project.",
      rows: [
        { task: "Copy a remote repo", command: "git clone git@github.com:user/repo.git" },
        { task: "New local repo", command: "git init -b main" },
        { task: "See remotes", command: "git remote -v" },
        { task: "Attach origin", command: "git remote add origin git@github.com:user/repo.git" },
        { task: "First push, set upstream", command: "git push -u origin main" },
      ],
      patterns: [
        {
          title: "Identity, once per machine",
          why: "Commits record this name and email. Work and personal accounts want different emails.",
          code: `git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main`,
        },
        {
          title: "Ignore generated files",
          why: "Commit this file. A secret already committed stays in history after you list it here.",
          lang: "plaintext",
          code: `node_modules/
.env
dist/
.DS_Store`,
        },
        {
          title: "SSH, once per machine",
          why: "GitHub stores the .pub file. The private key stays on the machine.",
          code: `ssh-keygen -t ed25519 -C "you@example.com"
# Paste ~/.ssh/id_ed25519.pub into GitHub → Settings → SSH keys
ssh -T git@github.com`,
        },
      ],
    },
    {
      id: "branches",
      title: "Branches",
      blurb: "One branch per change. main stays in a state you can deploy.",
      rows: [
        { task: "List branches and upstreams", command: "git branch -vv" },
        {
          task: "Create and switch",
          command: "git switch -c feature/login",
          note: "git checkout -b feature/login is the older spelling. git switch - returns to the previous branch.",
        },
        { task: "Switch to an existing branch", command: "git switch main" },
        { task: "Merge a branch into the one you are on", command: "git merge feature/login", asked: true },
        { task: "Delete a merged local branch", command: "git branch -d feature/login" },
        {
          task: "Delete a local branch anyway",
          command: "git branch -D feature/login",
          warn: "Drops commits that are not merged. Check git log first.",
        },
        { task: "Publish the current branch", command: "git push -u origin HEAD" },
        { task: "Delete the remote branch", command: "git push origin --delete feature/login" },
      ],
      patterns: [
        {
          title: "Feature branch",
          why: "Update main, branch from it, push with -u so later git push and git pull know the remote.",
          code: `git switch main
git pull
git switch -c feature/login
# edit, then the daily loop
git push -u origin HEAD`,
        },
      ],
    },
    {
      id: "sync",
      title: "Update from main",
      blurb: "Fetch is safe. Pull and rebase are how your branch learns about new commits.",
      rows: [
        {
          task: "Download, leave your files alone",
          command: "git fetch",
          note: "Updates origin/main. Your branch and working tree stay put.",
          asked: true,
        },
        {
          task: "Download and merge",
          command: "git pull",
          note: "fetch, then merge. This is the default unless pull.rebase is set.",
          asked: true,
        },
        {
          task: "Download and replay your commits",
          command: "git pull --rebase",
          note: "fetch, then rebase. Straight history, no merge commit.",
        },
        {
          task: "Replay this branch onto latest main",
          command: "git fetch && git rebase origin/main",
          asked: true,
        },
        { task: "Stop a rebase you regret", command: "git rebase --abort" },
        { task: "Go on after fixing a conflict", command: "git add path/file && git rebase --continue" },
      ],
    },
    {
      id: "undo",
      title: "Undo",
      blurb: "Pick the command from what you want to keep. Reset rewrites local history. Revert is the one you use after a push.",
      rows: [
        {
          task: "Throw away edits in a file",
          command: "git restore path/file",
          warn: "Those edits are gone. The old spelling is git checkout -- path/file.",
        },
        {
          task: "Unstage, keep the edits",
          command: "git restore --staged path/file",
          note: "The old spelling is git reset HEAD path/file.",
        },
        {
          task: "Undo the last commit, keep it staged",
          command: "git reset --soft HEAD~1",
          note: "HEAD moves back. Index and files stay as they were.",
          asked: true,
        },
        {
          task: "Undo the last commit, keep the files",
          command: "git reset HEAD~1",
          note: "Mixed is the default: files stay, the index is cleared.",
          asked: true,
        },
        {
          task: "Undo the last commit and the edits",
          command: "git reset --hard HEAD~1",
          warn: "Deletes uncommitted work. Use it on commits that exist only on your machine.",
          asked: true,
        },
        {
          task: "Undo a commit that was pushed",
          command: "git revert <sha>",
          note: "Adds a new commit that reverses that one. History stays put.",
          asked: true,
        },
        {
          task: "Fix the last commit message",
          command: 'git commit --amend -m "Correct message"',
          note: "Stage a forgotten file first, then git commit --amend --no-edit, to add it to that commit.",
          warn: "This rewrites the commit. Fine before anyone else has it.",
          asked: true,
        },
        {
          task: "Park uncommitted work",
          command: 'git stash push -m "wip login"',
          note: "git stash -u also takes untracked files. git stash pop brings the latest stash back.",
          asked: true,
        },
        {
          task: "Find a commit you reset away",
          command: "git reflog",
          note: "Shows where HEAD has been. git switch -c recover <sha> brings that commit back onto a branch.",
          asked: true,
        },
      ],
    },
    {
      id: "conflicts",
      title: "Conflicts and moving commits",
      blurb: "A conflict means both sides edited the same lines. You edit the file, stage it, and continue.",
      rows: [
        { task: "Give up on a merge", command: "git merge --abort" },
        {
          task: "Copy one commit onto this branch",
          command: "git cherry-pick <sha>",
          note: "Applies that commit's change here as a new commit.",
          asked: true,
        },
        {
          task: "Publish rewritten commits",
          command: "git push --force-with-lease",
          warn: "Replaces the remote branch with your local one. Use it on your feature branch after a rebase, not on main.",
          asked: true,
        },
      ],
      patterns: [
        {
          title: "Resolve a conflict",
          why: "Between the markers is the clash. Delete the markers, keep the code you want, then continue.",
          lang: "plaintext",
          code: `<<<<<<< HEAD
the version on the branch you are on
=======
the version being applied
>>>>>>> feature/login`,
        },
        {
          title: "After you have edited the file",
          code: `git add path/file
git rebase --continue   # or git commit, if this was a merge`,
        },
      ],
    },
    {
      id: "history",
      title: "Read history",
      blurb: "Use these when you are looking for a change, not when you are making one.",
      rows: [
        { task: "One commit, with its diff", command: "git show <sha>" },
        { task: "Who last changed each line", command: "git blame path/file", asked: true },
        {
          task: "What this branch changed since main",
          command: "git diff main...HEAD",
          note: "Three dots compares from the merge base, so you see your branch, not the gap on main.",
        },
        {
          task: "Find the commit that broke it",
          command: "git bisect start",
          note: "Then git bisect bad, git bisect good <sha>, and git bisect reset when you are done.",
          asked: true,
        },
      ],
    },
    {
      id: "interview",
      title: "Interview answers",
      blurb: "Say the short version. Add the trade-off if they ask why.",
      answers: [
        {
          q: "What are the three trees?",
          a: "The working tree is your files. The index is what the next commit will contain. HEAD is the current commit. git add copies the working tree into the index. git commit turns the index into a new commit and moves HEAD there.",
        },
        {
          q: "What is HEAD? What is a detached HEAD?",
          a: "HEAD names the commit you have checked out, usually the tip of the current branch. A detached HEAD means you checked out a commit rather than a branch. New commits from there have no branch name until you run git switch -c.",
        },
        {
          q: "What is the difference between fetch and pull?",
          a: "git fetch updates remote-tracking branches such as origin/main and does not touch your files. git pull fetches and then merges into the current branch. With pull.rebase or git pull --rebase, that second step is a rebase.",
        },
        {
          q: "What is the difference between merge and rebase?",
          a: "Merge joins two histories and, when both sides have new commits, records a merge commit. Rebase copies your commits on top of the other branch so the history reads as a straight line. Rebase your own feature branch before anyone else has those commits. Rebase of main, or of a branch teammates already pulled, rewrites commits they are using.",
        },
        {
          q: "What is a fast-forward?",
          a: "If the branch you are on has no commits that the incoming branch lacks, merge only moves the pointer forward. Git does not create a merge commit.",
        },
        {
          q: "What do soft, mixed, and hard reset do?",
          a: "All three move the branch pointer. --soft leaves the index and the working tree as they were, so the undone commit is still staged. Mixed, the default, clears the index and keeps the files. --hard makes the index and the working tree match the target commit, which deletes uncommitted work.",
        },
        {
          q: "When do you reset, and when do you revert?",
          a: "Reset moves the branch pointer, so it belongs on commits that exist only in your local repo. Revert adds a new commit that undoes an older one, which is the way to undo something already pushed. Reverting a merge commit needs git revert -m 1 <sha> so Git knows which parent is the mainline.",
        },
        {
          q: "What is the staging area for?",
          a: "It lets a commit contain part of your working tree. git add -p puts chosen hunks in the index, and the commit records the index, so unrelated edits can stay uncommitted.",
        },
        {
          q: "What does stash do?",
          a: "It stores uncommitted work and gives you a clean tree so you can switch branches. git stash pop applies the latest stash and removes it from the stash list. Tracked edits are included; untracked files need git stash -u.",
        },
        {
          q: "When is a force push reasonable?",
          a: "After you rewrote your own feature branch, usually with rebase or amend, and you need the remote to match. git push --force-with-lease refuses if the remote has commits you have not fetched. A force-push of main overwrites the branch everyone else is based on.",
        },
      ],
    },
  ],
};
