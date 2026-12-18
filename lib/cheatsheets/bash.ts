import type { CommandSheetData } from "@/lib/cheatsheets/command";

export const bashSheet: CommandSheetData = {
  kicker: "Bash",
  title: "Bash cheat sheet",
  subtitle: "The terminal commands you actually run, and the quoting, pipes, and permissions questions interviews ask.",
  sections: [
    {
      id: "files",
      title: "Move and look",
      blurb: "Navigation, copying, and reading files. This is the part you type without thinking.",
      rows: [
        { task: "Where am I", command: "pwd" },
        { task: "List files, including hidden", command: "ls -la", note: "ls -lt sorts by modification time." },
        {
          task: "Change directory",
          command: "cd path/to/dir",
          note: "cd with no args goes home. cd .. goes up. cd - returns to the previous directory.",
        },
        { task: "Create nested folders", command: "mkdir -p a/b/c" },
        { task: "Create a file, or update its timestamp", command: "touch file.txt" },
        { task: "Copy a file", command: "cp source.txt dest.txt", note: "cp -r copies a directory." },
        { task: "Move or rename", command: "mv old.txt new.txt" },
        { task: "Delete a file", command: "rm file.txt" },
        {
          task: "Delete a directory",
          command: "rm -rf dir/",
          warn: "There is no trash and no prompt. If the path is in a variable, print it before you run this.",
        },
        { task: "Print a short file", command: "cat file.txt" },
        { task: "Page a long file", command: "less file.txt", note: "q quits. / searches. G jumps to the end." },
        {
          task: "Follow a log",
          command: "tail -f app.log",
          note: "Ctrl+C stops it. head -n 20 and tail -n 20 show a slice.",
        },
        { task: "Count lines", command: "wc -l file.txt" },
      ],
    },
    {
      id: "find",
      title: "Find",
      blurb: "grep searches inside files. find searches by name. command -v tells you whether a program is installed.",
      rows: [
        { task: "Search one file", command: 'grep -n "ERROR" app.log', note: "-n prints line numbers. -i ignores case." },
        {
          task: "Search a tree",
          command: 'grep -RIn --exclude-dir=node_modules "TODO" .',
          note: "-R recurses, -I skips binary files, -n prints numbers.",
          asked: true,
        },
        {
          task: "Files by name",
          command: 'find . -name "*.log"',
          note: "Quote the pattern so the shell does not expand it first.",
          asked: true,
        },
        { task: "Files changed in the last day", command: "find . -mtime -1 -type f" },
        {
          task: "Where a program lives",
          command: "command -v python3",
          note: "Works in scripts. type python3 also says whether it is a builtin or an alias.",
        },
      ],
    },
    {
      id: "pipes",
      title: "Pipes and redirects",
      blurb: "A pipe connects two programs. A redirect connects a program to a file. Stderr is separate from stdout until you join them.",
      rows: [
        {
          task: "Send stdout to the next command",
          command: "cmd1 | cmd2",
          note: "Stderr stays on the terminal.",
          asked: true,
        },
        { task: "Overwrite a file with stdout", command: "cmd > file", asked: true },
        { task: "Append stdout", command: "cmd >> file", asked: true },
        { task: "Send stderr to a file", command: "cmd 2> errors.log" },
        {
          task: "Send stdout and stderr to a file",
          command: "cmd > all.log 2>&1",
          note: "Stdout is pointed at the file first, then stderr is pointed at stdout.",
          asked: true,
        },
        { task: "Read a file as stdin", command: "cmd < file" },
        { task: "Run the next command only on success", command: "cmd1 && cmd2", asked: true },
        { task: "Run the next command only on failure", command: "cmd1 || cmd2" },
        { task: "Discard stdout and stderr", command: "cmd >/dev/null 2>&1" },
      ],
      patterns: [
        {
          title: "Two you will type",
          why: "head cuts a noisy search down. The test log keeps failures as well as output because 2>&1 comes after >.",
          code: `grep -n "ERROR" app.log | head
npm test > test.log 2>&1`,
        },
      ],
    },
    {
      id: "permissions",
      title: "Permissions",
      blurb: "Three digits: owner, group, others. Read is 4, write is 2, execute is 1.",
      rows: [
        { task: "See owner and mode", command: "ls -l file", asked: true },
        { task: "Normal file", command: "chmod 644 file", note: "You can read and write. Everyone else can read.", asked: true },
        {
          task: "Script or directory",
          command: "chmod 755 script.sh",
          note: "You can write. Everyone can read and execute. A directory needs execute to be entered.",
          asked: true,
        },
        { task: "Add execute, leave other bits", command: "chmod +x script.sh" },
        {
          task: "Private SSH key",
          command: "chmod 600 ~/.ssh/id_ed25519",
          note: "Owner can read and write. SSH refuses a private key that is looser than this.",
        },
        { task: "Change owner and group", command: "sudo chown user:group file" },
        {
          task: "Symbolic link",
          command: "ln -s /real/path link-name",
          note: "The link stores a path. ln without -s makes a hard link, a second name for the same file.",
          asked: true,
        },
      ],
      patterns: [
        {
          title: "How to read ls -l",
          lang: "plaintext",
          code: `-rwxr-xr-x  1 you staff  4096  deploy.sh
# -    file        d = directory, l = symlink
# rwx  owner      4+2+1 = 7
# r-x  group      4+0+1 = 5
# r-x  others     4+0+1 = 5
# mode 755`,
        },
      ],
    },
    {
      id: "processes",
      title: "Processes and disk",
      blurb: "Stop a job, find a pid, see whether the disk is full.",
      rows: [
        { task: "Run in the background", command: "cmd &" },
        { task: "Jobs in this shell", command: "jobs" },
        { task: "Resume in the background", command: "bg", note: "Ctrl+Z suspends the foreground job first." },
        { task: "Bring it to the foreground", command: "fg" },
        { task: "Find a pid", command: "pgrep -af node" },
        { task: "Ask a process to exit", command: "kill <pid>", note: "Sends SIGTERM so it can clean up." },
        {
          task: "Force it to exit",
          command: "kill -9 <pid>",
          warn: "SIGKILL skips cleanup. Try kill without -9 first.",
        },
        { task: "Run one command as root", command: "sudo <cmd>" },
        { task: "Free disk space", command: "df -h" },
        { task: "Size of a folder", command: "du -sh dir/" },
      ],
    },
    {
      id: "script",
      title: "Variables and scripts",
      blurb: "Quote expansions. A script starts with a shebang and set -euo pipefail.",
      rows: [
        { task: "Export for child processes", command: "export APP_ENV=production" },
        { task: "Set a variable for one command", command: "APP_ENV=production npm test" },
        {
          task: "Print a value safely",
          command: 'printf \'%s\\n\' "$name"',
          note: "Double quotes expand $name and keep spaces as one argument.",
          asked: true,
        },
        {
          task: "Exit status of the last command",
          command: "echo $?",
          note: "0 means success. Run it immediately; the next command replaces it.",
          asked: true,
        },
        {
          task: "Script arguments",
          command: '"$@"',
          note: "$1 is the first argument. $# is how many. \"$@\" keeps each argument intact.",
          asked: true,
        },
        { task: "Capture output", command: 'files="$(ls)"', note: '"$()" is the form to use. Backticks are the old spelling.' },
        {
          task: "Default when empty or unset",
          command: 'name="${1:-guest}"',
          note: '${1:?usage: script <file>} exits with that message if the argument is missing.',
        },
      ],
      patterns: [
        {
          title: "A script that fails loudly",
          why: "set -euo pipefail exits on a failed command, an unset variable, or a failed stage in a pipeline. [[ ]] is the bash test; the spaces inside the brackets are required. Quote every expansion.",
          code: `#!/usr/bin/env bash
set -euo pipefail

file="\${1:?usage: script <file>}"

if [[ ! -f "$file" ]]; then
  printf 'no such file: %s\\n' "$file" >&2
  exit 1
fi

while IFS= read -r line; do
  printf '%s\\n' "$line"
done < "$file"`,
        },
      ],
    },
    {
      id: "tools",
      title: "A few tools",
      blurb: "The other programs that show up in a normal week. Each one has a large manual; these are the invocations people remember.",
      rows: [
        {
          task: "HTTP request",
          command: "curl -fsSL https://example.com",
          note: "-f fails on HTTP errors, -L follows redirects, -sS stays quiet unless something breaks.",
        },
        { task: "Save a download", command: "curl -fsSL -o out.tgz https://example.com/out.tgz" },
        { task: "Make a gzip archive", command: "tar -czf out.tgz dir" },
        { task: "Unpack it", command: "tar -xzf out.tgz" },
        { task: "SSH", command: "ssh user@host" },
        { task: "Copy a file over SSH", command: "scp file.txt user@host:~/file.txt" },
        {
          task: "Sync a folder",
          command: "rsync -a src/ dest/",
          note: "The trailing slash on src/ copies the contents, not the folder itself.",
        },
        { task: "Replace text in a stream", command: "sed 's/old/new/g'", note: "Prints the result. sed -i edits the file in place." },
        { task: "Print the second column", command: "awk '{print $2}'" },
      ],
    },
    {
      id: "keys",
      title: "Keys worth memorizing",
      blurb: "These save more time than another dozen commands.",
      rows: [
        { task: "Search history", command: "Ctrl+R", note: "Type a few letters, Ctrl+R again for the older match." },
        { task: "Stop the running command", command: "Ctrl+C" },
        { task: "Suspend the running command", command: "Ctrl+Z", note: "Then bg or fg." },
        { task: "Clear the screen", command: "Ctrl+L" },
        { task: "Start and end of the line", command: "Ctrl+A / Ctrl+E" },
        { task: "Complete a name", command: "Tab" },
        { task: "Rerun the last command as root", command: "sudo !!" },
        { task: "Last argument of the last command", command: "!$", note: "mkdir notes && cd !$" },
      ],
    },
    {
      id: "interview",
      title: "Interview answers",
      blurb: "These are the questions. The tables above are the commands those answers refer to.",
      answers: [
        {
          q: "What is the difference between single and double quotes?",
          a: "Single quotes are literal: $name and $(cmd) are not expanded. Double quotes expand variables and command substitution, and they keep the result as one argument so spaces survive. Quote expansions by default: \"$name\".",
        },
        {
          q: "What goes wrong if you leave $name unquoted?",
          a: "The shell splits the value on spaces and then expands globs. If name is 'my file.txt', rm $name tries to delete my and file.txt. rm \"$name\" deletes one file. If name is '*.log', the unquoted form expands to matching filenames.",
        },
        {
          q: "What is a pipe, and how is it different from a redirect?",
          a: "A pipe connects one command's stdout to the next command's stdin. Both commands run at the same time. A redirect connects a command to a file: > writes stdout, >> appends, < reads a file as stdin. Stderr is not part of a pipe until you add 2>&1.",
        },
        {
          q: "Why does the order of >file and 2>&1 matter?",
          a: "Redirects are applied left to right. cmd >file 2>&1 sends stdout to the file, then points stderr at stdout, so both land in the file. cmd 2>&1 >file points stderr at the terminal first, then sends stdout to the file, so errors stay on the terminal.",
        },
        {
          q: "What does $? mean?",
          a: "The exit status of the last command. 0 means success. Any other value means failure. In a pipeline, $? is the status of the last command unless the script has set -o pipefail, in which case it is the rightmost non-zero status.",
        },
        {
          q: "What does set -euo pipefail do?",
          a: "-e exits the script when a command fails. -u exits when the script reads an unset variable. pipefail makes a pipeline fail if any stage fails, not only the last. Put the line under the shebang.",
        },
        {
          q: "What do $1, $#, $@, and $* mean?",
          a: "$1 is the first argument. $# is the count. \"$@\" expands to every argument, each one still separate. \"$*\" joins them into a single string. \"$@\" is the form that preserves arguments.",
        },
        {
          q: "How do chmod numbers work?",
          a: "Three digits, for owner, group, and others. Read is 4, write is 2, execute is 1. 644 is rw-r--r--. 755 is rwxr-xr-x, which is what scripts and directories need. 600 is owner-only, which is what a private key needs. 777 gives every account write access; the usual real problem is ownership or a missing execute bit.",
        },
        {
          q: "What is the difference between a hard link and a symbolic link?",
          a: "ln -s creates a symbolic link, which stores a path and can dangle if the target moves. ln creates a hard link, another directory entry for the same inode. A hard link stays valid if you rename the original, and on Linux it cannot cross filesystems or point at a directory.",
        },
        {
          q: "What is the shebang for?",
          a: "The first line, #!/usr/bin/env bash, tells the kernel which interpreter to run when you execute the file. env looks up bash on PATH. The file also needs execute permission: chmod +x script.sh.",
        },
      ],
    },
  ],
};
