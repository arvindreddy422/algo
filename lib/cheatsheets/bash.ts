import type { CheatSheet } from "@/lib/cheatsheets/types";

export const bashSheet: CheatSheet = {
  slug: "bash",
  title: "Bash Cheat Sheet",
  subtitle: "Commands, scripting patterns and shortcuts for Bash, searchable and copy-ready.",
  guideFile: "bash-guide.md",
  sections: [
    {
      id: "basics",
      title: "Basics",
      quick: [
        ["Where am I?", "pwd"],
        ["Go home", "cd ~"],
        ["List all files", "ls -la"],
        ["Search history", "Ctrl+R"],
      ],
      groups: [
        {
          title: "Navigation",
          snippets: [
            { title: "Print working directory", code: `pwd`, output: "/home/user/projects" },
            { title: "Change directory", code: `cd /path/to/dir` },
            { title: "Go to home directory", code: `cd ~` },
            { title: "Go back one level", code: `cd ..` },
            { title: "Previous directory", code: `cd -`, output: "toggles between two last directories" },
            { title: "List files (long + hidden)", code: `ls -la` },
            { title: "List sorted by modification time", code: `ls -lt` },
            {
              title: "More ls options",
              added: true,
              code: `ls -lh        # human-readable sizes
ls -lS        # sort by size
ls -ltr       # oldest first
ls -1         # one per line
ls -R         # recursive
tree -L 2     # directory tree, 2 levels (if installed)`,
            },
            {
              title: "Directory stack",
              added: true,
              code: `pushd /var/log    # go there, remember where you were
pushd /etc
dirs -v           # show stack
popd              # back to previous`,
            },
          ],
        },
        {
          title: "Environment Variables",
          snippets: [
            { title: "Print a variable", code: `echo $HOME`, output: "/home/username" },
            { title: "Set and export variable", code: `export MY_VAR="hello"` },
            { title: "List all env variables", code: `env` },
            { title: "Unset a variable", code: `unset MY_VAR` },
            { title: "Append to PATH", code: `export PATH="$PATH:/new/path"` },
            {
              title: "Run one command with a temp variable",
              added: true,
              code: `NODE_ENV=production node app.js   # only for this command
env -i bash                       # start with empty environment
printenv PATH                     # print one env var`,
            },
            {
              title: "Common built-in variables",
              added: true,
              code: `echo $USER $HOME $SHELL $PWD $OLDPWD
echo $HOSTNAME $RANDOM $SECONDS $LINENO
echo $BASH_VERSION`,
              note: "$RANDOM gives 0-32767; $SECONDS counts seconds since the shell started.",
            },
          ],
        },
        {
          title: "History & Help",
          snippets: [
            { title: "Show command history", code: `history` },
            { title: "Repeat last command", code: `!!`, note: "sudo !! reruns the last command as root" },
            { title: "Reverse search history", code: `Ctrl+R`, lang: "plaintext" },
            { title: "Read the manual", code: `man ls` },
            {
              title: "Find where a command lives",
              code: `command -v python3   # preferred (POSIX, works in scripts)
type -P python3      # path only, bash builtin
which python3        # classic; external binary, less reliable in scripts`,
              output: "/usr/bin/python3",
              note: "Prefer command -v or type over which. which can miss builtins/aliases and behave differently across OSes.",
            },
            { title: "Show command type", code: `type cd`, output: "cd is a shell builtin" },
            {
              title: "History expansion",
              added: true,
              code: `!$          # last argument of previous command
!*          # all arguments of previous command
!n          # run command number n
!-2         # command two back
!git        # last command starting with "git"
^old^new    # rerun last command replacing old with new`,
            },
            {
              title: "More help commands",
              added: true,
              code: `help cd           # help for builtins
ls --help         # quick usage
whatis ls         # one-line description
apropos copy      # search man pages by keyword
history -c        # clear history
HISTCONTROL=ignorespace   # commands starting with space aren't saved`,
            },
          ],
        },
      ],
    },
    {
      id: "files",
      title: "Files & Dirs",
      quick: [
        ["Create nested dirs", "mkdir -p a/b/c"],
        ["Copy directory", "cp -r src/ dest/"],
        ["Find by name", 'find . -name "*.log"'],
        ["Disk usage", "du -sh dir/"],
      ],
      groups: [
        {
          title: "Create & Delete",
          snippets: [
            { title: "Create empty file", code: `touch file.txt`, note: "Also updates the timestamp of an existing file." },
            { title: "Create directory", code: `mkdir mydir` },
            { title: "Create nested directories", code: `mkdir -p a/b/c` },
            { title: "Remove file", code: `rm file.txt` },
            {
              title: "Remove directory recursively",
              code: `rm -rf mydir/`,
              warn: "No confirmation, deletes everything permanently",
            },
            {
              title: "Safer removals",
              added: true,
              code: `rm -i file.txt     # ask before each file
rmdir emptydir     # only removes empty directories
mktemp             # create a unique temp file
mktemp -d          # create a unique temp directory`,
            },
          ],
        },
        {
          title: "Copy, Move & Rename",
          snippets: [
            { title: "Copy file", code: `cp source.txt dest.txt` },
            { title: "Copy directory", code: `cp -r src/ dest/` },
            { title: "Move or rename", code: `mv old.txt new.txt` },
            { title: "Create symbolic link", code: `ln -s /target /link-name` },
            {
              title: "Copy / move options",
              added: true,
              code: `cp -a src/ dest/     # archive: keep perms, times, links
cp -i a.txt b.txt    # prompt before overwrite
cp -u *.txt backup/  # only newer files
mv -n a.txt b.txt    # never overwrite
ln file hardlink     # hard link
readlink -f link     # resolve a symlink to its real path`,
            },
          ],
        },
        {
          title: "View & Find",
          snippets: [
            { title: "Print file", code: `cat file.txt` },
            { title: "View with pager", code: `less file.txt`, note: "q=quit /=search G=end g=start" },
            { title: "First 20 lines", code: `head -n 20 file.txt` },
            { title: "Last 20 lines", code: `tail -n 20 file.txt` },
            {
              title: "Follow file in real time",
              code: `tail -f app.log    # follow by fd (breaks if file is rotated)
tail -F app.log    # follow by name — survives logrotate (preferred for logs)`,
              note: "Streams new lines as they appear. Ctrl+C to stop. Prefer -F for production logs.",
            },
            { title: "Find files by name", code: `find . -name "*.log"` },
            { title: "Find files modified in last 24h", code: `find . -mtime -1 -type f` },
            { title: "Disk usage of directory", code: `du -sh mydir/`, output: "148M mydir/" },
            { title: "Free disk space", code: `df -h` },
            {
              title: "find - more filters and actions",
              added: true,
              code: `find . -type d -name "node_modules" -prune   # match dirs
find . -iname "*.jpg"                        # case-insensitive
find . -size +100M                           # bigger than 100MB
find . -mmin -30                             # changed in last 30 min
find . -maxdepth 2 -type f                   # limit depth
find . -empty -delete                        # delete empty files/dirs
find . -name "*.sh" -exec chmod +x {} \\;     # run per file
find . -name "*.log" -exec rm {} +           # batch arguments
# Interactive alternative: fd "\\.log$"  (see Text & Search → Modern search tools)`,
            },
            {
              title: "File info",
              added: true,
              code: `file image.png      # detect file type
stat file.txt       # size, perms, timestamps
wc -c file.txt      # byte count
basename /a/b/c.txt # c.txt
dirname /a/b/c.txt  # /a/b
realpath file.txt   # absolute path`,
            },
            {
              title: "Compare files",
              added: true,
              code: `diff a.txt b.txt
diff -u a.txt b.txt > fix.patch   # unified diff
patch < fix.patch
cmp a.bin b.bin                   # byte-level compare
comm -12 <(sort a) <(sort b)      # lines common to both`,
            },
          ],
        },
      ],
    },
    {
      id: "text",
      title: "Text & Search",
      quick: [
        ["Search recursively", 'grep -rn "TODO" .'],
        ["Replace in file", "sed -i 's/a/b/g' file"],
        ["Print a column", "awk '{print $2}' file"],
        ["Count occurrences", "sort | uniq -c | sort -rn"],
      ],
      groups: [
        {
          title: "grep",
          snippets: [
            { title: "Search for pattern in file", code: `grep "error" app.log` },
            { title: "Case-insensitive search", code: `grep -i "error" app.log` },
            { title: "Recursive search in directory", code: `grep -r "TODO" ./src/` },
            { title: "Show line numbers", code: `grep -n "error" app.log` },
            { title: "Invert match", code: `grep -v "debug" app.log` },
            {
              title: "Extended / fixed-string search",
              code: `grep -E "error|warn|fatal" app.log   # extended regex (was: egrep)
grep -F "a.b*c" file.txt             # fixed string (was: fgrep)`,
              note: "egrep and fgrep are deprecated. Use grep -E and grep -F instead.",
            },
            { title: "Context lines around match", code: `grep -C 3 "error" app.log`, note: "-A after, -B before, -C both" },
            {
              title: "More grep flags",
              added: true,
              code: `grep -c "error" app.log           # count matching lines
grep -l "TODO" -r .               # filenames only
grep -w "id" file.txt             # whole word
grep -o "[0-9]\\+" file.txt        # only the matched part
grep -r --include="*.ts" "useState" src/
grep -r --exclude-dir=node_modules "TODO" .`,
            },
            {
              title: "Modern search tools (optional)",
              added: true,
              code: `rg "TODO" src/                 # ripgrep: fast recursive search
rg -n -t ts "useState"         # type filter + line numbers
fd "\\.log$"                   # find files by name (faster find)
fd -e ts -x wc -l              # run a command per match
bat file.txt                   # cat with syntax highlighting
bat -A file.txt                # show tabs / trailing spaces`,
              note: "Install via apt/brew. Keep grep/find for scripts and POSIX hosts; use rg/fd/bat interactively.",
            },
          ],
        },
        {
          title: "sed & awk",
          snippets: [
            { title: "Replace all matches globally", code: `sed 's/foo/bar/g' file.txt` },
            {
              title: "Edit file in-place (GNU)",
              code: `sed -i 's/foo/bar/g' file.txt`,
              tag: "GNU",
              note: "macOS needs: sed -i '' 's/foo/bar/g'",
            },
            { title: "Delete lines matching pattern", code: `sed '/^#/d' file.txt` },
            { title: "Print specific column", code: `awk '{print $2}' file.txt` },
            { title: "Sum a numeric column", code: `awk '{sum+=$1} END{print sum}' file.txt` },
            { title: "Custom field separator", code: `awk -F: '{print $1}' /etc/passwd` },
            {
              title: "More sed",
              added: true,
              code: `sed -n '10,20p' file.txt        # print lines 10-20
sed -n '/start/,/end/p' file    # print between patterns
sed '1d' file.txt               # delete first line
sed '$a\\new last line' file     # append a line
sed -E 's/([0-9]+)/<\\1>/g' f    # capture groups
sed -i.bak 's/a/b/' file        # in-place with backup`,
            },
            {
              title: "More awk",
              added: true,
              code: `awk 'NR==5' file               # line 5
awk 'NR>1' data.csv            # skip header
awk '$3 > 100' file            # filter rows by column
awk '{print NF}' file          # number of fields per line
awk -F, '{print $1","$3}' data.csv
awk '{count[$1]++} END{for(k in count) print k, count[k]}' access.log`,
            },
          ],
        },
        {
          title: "Text processing tools",
          snippets: [
            {
              title: "sort, uniq, cut, tr",
              added: true,
              code: `sort file.txt              # alphabetical
sort -n / -r / -h          # numeric / reverse / human sizes
sort -t, -k2 -n data.csv   # by 2nd CSV column
sort -u file.txt           # sort + dedupe
uniq -c                    # count adjacent duplicates (sort first)
cut -d, -f1,3 data.csv     # pick columns
cut -c1-10 file.txt        # first 10 chars
tr 'a-z' 'A-Z' < f         # uppercase
tr -d '\\r' < win.txt       # strip CR
tr -s ' ' < f              # squeeze spaces`,
            },
            {
              title: "wc, tee, column, paste",
              added: true,
              code: `wc -l -w -c file.txt           # lines, words, bytes
cmd | tee out.log              # show and save output
cmd | tee -a out.log           # append
column -t -s, data.csv         # align as table
paste -d, a.txt b.txt          # merge files side by side
nl file.txt                    # number lines
rev file.txt                   # reverse each line
seq 1 5                        # 1..5, one per line`,
            },
            {
              title: "printf - formatted output",
              added: true,
              code: `printf "%s is %d years\\n" "Alice" 30
printf "%-10s|%5.2f\\n" "price" 3.14159
printf '%s\\n' "\${arr[@]}"       # one array item per line`,
              note: "More portable and predictable than echo -e.",
            },
            {
              title: "jq - JSON on the command line",
              added: true,
              code: `curl -s api/users | jq '.'              # pretty print
jq '.[0].name' users.json
jq -r '.[] | .email' users.json         # raw strings
jq 'map(select(.age > 30))' users.json`,
            },
          ],
        },
        {
          title: "xargs",
          snippets: [
            { title: "Pass stdin lines as arguments", code: `cat files.txt | xargs rm` },
            { title: "Handle filenames with spaces", code: `find . -name "*.tmp" -print0 | xargs -0 rm` },
            {
              title: "Run N jobs in parallel",
              code: `cat urls.txt | xargs -P 4 -I{} curl -O {}`,
              note: "Downloads 4 URLs simultaneously. -I{} is the placeholder",
            },
            {
              title: "Batch size and preview",
              added: true,
              code: `echo a b c d | xargs -n 2 echo   # 2 args per call
ls *.log | xargs -p rm           # confirm each call
ls | xargs -r rm                 # don't run if input empty`,
            },
          ],
        },
        {
          title: "Pipes & Redirection",
          snippets: [
            { title: "Redirect stdout to file", code: `echo "hello" > out.txt` },
            { title: "Append to file", code: `echo "world" >> out.txt` },
            { title: "Redirect stderr to file", code: `command 2> errors.log` },
            { title: "Redirect both stdout and stderr", code: `command > out.txt 2>&1` },
            { title: "Discard all output", code: `command > /dev/null 2>&1` },
            { title: "Chain commands with pipes", code: `cat file.txt | sort | uniq -c | sort -rn` },
            {
              title: "Redirection reference",
              lang: "plaintext",
              code: `cmd > file        overwrite file with stdout
cmd >> file       append stdout to file
cmd < file        read stdin from file
cmd 2> file       redirect stderr
cmd 2>&1          merge stderr into stdout
cmd > /dev/null   discard output`,
            },
            {
              title: "More redirection",
              added: true,
              code: `cmd &> all.log          # stdout + stderr (bash shorthand)
cmd |& tee log          # pipe stdout + stderr
cmd 2>&1 >/dev/null     # keep only stderr (order matters)
set -o noclobber        # prevent > from overwriting files
cmd >| file             # force overwrite with noclobber on
exec > >(tee run.log) 2>&1   # log everything a script prints`,
            },
          ],
        },
      ],
    },
    {
      id: "processes",
      title: "Processes",
      quick: [
        ["List processes", "ps aux"],
        ["Find PID", "pgrep nginx"],
        ["Kill process", "kill 1234"],
        ["Run in background", "cmd &"],
      ],
      groups: [
        {
          title: "Process Management",
          snippets: [
            { title: "List all running processes", code: `ps aux` },
            {
              title: "Interactive process viewer",
              code: `top                 # always available
htop                # friendlier TUI (install if missing)
btop                # modern colorful alternative
pidstat 1           # per-process CPU over time (sysstat)`,
              note: "Keep top for rescue shells. Prefer htop/btop day to day when installed.",
            },
            { title: "Find PID by name", code: `pgrep nginx`, note: "Or: ps aux | grep nginx" },
            { title: "Kill process by PID", code: `kill 1234` },
            {
              title: "Force kill (SIGKILL)",
              code: `kill -9 1234
# Prefer the signal name form:
kill -KILL 1234`,
              warn: "Immediate termination, no cleanup. Use as last resort. Prefer kill -TERM first.",
            },
            { title: "Kill all processes by name", code: `pkill nginx` },
            {
              title: "Signals",
              added: true,
              code: `kill -l              # list signals
kill -TERM 1234      # 15: polite stop (default) — preferred over kill -15
kill -HUP 1234       # 1: reload config for many daemons
kill -STOP / -CONT 1234   # pause / resume
killall node         # kill by exact name`,
            },
            {
              title: "Process details",
              added: true,
              code: `ps -ef --forest          # tree view
ps -p 1234 -o pid,ppid,%cpu,%mem,cmd
pstree -p                # process tree
lsof -p 1234             # files a process has open
nice -n 10 ./job.sh      # start with lower priority
renice -n 5 -p 1234      # change priority`,
            },
          ],
        },
        {
          title: "Background & Jobs",
          snippets: [
            { title: "Run command in background", code: `long-command &`, output: "[1] 4823 (job number and PID)" },
            { title: "List background jobs", code: `jobs` },
            { title: "Bring job to foreground", code: `fg %1` },
            { title: "Resume suspended job in background", code: `bg %1` },
            { title: "Run immune to terminal close", code: `nohup command > out.log 2>&1 &` },
            {
              title: "Suspend / stop / end",
              lang: "plaintext",
              code: `Ctrl+Z   suspend the foreground process
Ctrl+C   terminate the foreground process
Ctrl+D   end input / close the session`,
            },
            {
              title: "wait, disown and $!",
              added: true,
              code: `./a.sh & pid_a=$!      # $! = PID of last background job
./b.sh &
wait $pid_a            # wait for one
wait                   # wait for all
disown -h %1           # keep job alive after logout`,
            },
            {
              title: "Run with a time limit",
              added: true,
              code: `timeout 10s ./slow.sh   # kill after 10 seconds
sleep 5                 # pause 5 seconds`,
            },
          ],
        },
        {
          title: "System info & services",
          snippets: [
            {
              title: "System information",
              added: true,
              code: `uname -a          # kernel + architecture
uptime            # load average
free -h           # memory
lscpu             # CPU info
lsblk             # disks and partitions
hostname          # machine name
cat /etc/os-release`,
            },
            {
              title: "systemd services",
              added: true,
              code: `systemctl status nginx
sudo systemctl start|stop|restart nginx
sudo systemctl enable nginx      # start on boot
journalctl -u nginx -f           # follow service logs
journalctl --since "1 hour ago"`,
            },
          ],
        },
      ],
    },
    {
      id: "scripting",
      title: "Scripting",
      quick: [
        ["Shebang", "#!/usr/bin/env bash"],
        ["Strict mode", "set -euo pipefail"],
        ["Last exit code", "$?"],
        ["Run a script", "chmod +x s.sh && ./s.sh"],
      ],
      groups: [
        {
          title: "Script Skeleton & Special Vars",
          snippets: [
            {
              title: "Shebang line",
              code: `#!/usr/bin/env bash`,
              note: "First line of the script. #!/bin/bash also works. Without it the script may run under sh and break bash syntax.",
            },
            {
              title: "Strict mode",
              code: `set -euo pipefail`,
              note: "-e exit on error, -u error on unset var, -o pipefail catch pipe failures",
            },
            {
              title: "Special variables",
              code: `$0  # script name
$1  # first argument ($1-$9, then \${10})
$@  # all arguments (separate words)
$*  # all arguments (one string when quoted)
$#  # argument count
$?  # last exit code
$$  # current shell PID
$!  # PID of last background process`,
            },
            { title: "Make executable and run", code: `chmod +x script.sh && ./script.sh`, note: "Or: bash script.sh (no execute permission needed)" },
            {
              title: "Comments",
              code: `# single-line comment
: '
multi-line "comment" workaround
(not a true comment block)
'`,
            },
            {
              title: "Script template",
              added: true,
              code: `#!/usr/bin/env bash
set -euo pipefail
IFS=$'\\n\\t'

SCRIPT_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"

usage() { echo "Usage: $0 [-v] <file>" >&2; exit 1; }

main() {
  [[ $# -ge 1 ]] || usage
  echo "Processing $1"
}

main "$@"`,
            },
            {
              title: "Exit codes",
              added: true,
              code: `exit 0          # success
exit 1          # generic failure
cmd; echo $?    # 0 = ok, 1-255 = error
cmd || exit 1   # stop if cmd fails
echo "\${PIPESTATUS[@]}"   # exit codes of each command in last pipe`,
            },
            {
              title: "Source a file vs run it",
              added: true,
              code: `source ./env.sh   # run in current shell (vars persist)
. ./env.sh        # same, POSIX form
./env.sh          # run in a child process`,
            },
          ],
        },
        {
          title: "Quoting",
          snippets: [
            {
              title: "Quoting rules",
              code: `echo 'Single: $HOME stays literal'
echo "Double: $HOME expands"
echo "Command: $(date)"     # preferred
echo "Backticks: \`date\`"    # old style
echo "Escape: \\$HOME"        # backslash escapes one char`,
              note: "Always quote variables: \"$NAME\" prevents word splitting and glob expansion.",
            },
            {
              title: "ANSI-C quoting",
              added: true,
              code: `echo $'tab:\\there\\nnew line'
IFS=$'\\n'`,
            },
          ],
        },
        {
          title: "Variables & Strings",
          snippets: [
            { title: "Assign variable (no spaces around =)", code: `name="Alice"
NAME = "John"    # Error - no spaces around =` },
            {
              title: "Command substitution",
              code: `today=$(date +%Y-%m-%d)   # preferred
today=\`date +%Y-%m-%d\`     # classic backticks — avoid in new code`,
              output: "today=2026-04-27",
              note: "$(...) nests cleanly and is easier to read. Keep backticks only when you must match ancient scripts.",
            },
            {
              title: "Arithmetic expansion",
              code: `result=$((5 * 3 + 2))   # preferred
let "result = 5 * 3 + 2"  # older style
result=$(expr 5 \\* 3 + 2) # legacy external command — avoid`,
              output: "result=17",
            },
            { title: "Default value if unset", code: `echo "\${MY_VAR:-default}"` },
            { title: "String length", code: `echo \${#name}`, output: "5 (for Alice)" },
            { title: "Substring (offset:length)", code: `echo \${name:0:3}`, output: "Ali" },
            {
              title: "Uppercase / lowercase (bash 4+)",
              tag: "bash 4+",
              code: `echo \${name^^}   # ALICE
echo \${name,,}   # alice
echo \${name^}    # capitalize first letter
# Also see @U / @L under Bash 5+ extras`,
            },
            {
              title: "Replace and strip",
              code: `str="Hello World"
echo "\${str/World/Bash}"   # replace first  -> Hello Bash
echo "\${str//o/0}"         # replace all    -> Hell0 W0rld
file="archive.tar.gz"
echo "\${file#*.}"          # strip shortest prefix -> tar.gz
echo "\${file##*.}"         # strip longest prefix  -> gz
echo "\${file%.*}"          # strip shortest suffix -> archive.tar
echo "\${file%%.*}"         # strip longest suffix  -> archive`,
            },
            {
              title: "Contains / starts with",
              code: `[[ "$str" == *"World"* ]] && echo "contains World"
[[ "$str" == Hello* ]] && echo "starts with Hello"`,
            },
            {
              title: "Split a string by IFS",
              code: `IFS=',' read -ra parts <<< "a,b,c"
echo "\${parts[0]}"    # a`,
            },
            {
              title: "Parameter expansion defaults",
              added: true,
              code: `\${var:-default}   # use default if unset/empty
\${var:=default}   # use AND assign default
\${var:?message}   # exit with error if unset/empty
\${var:+other}     # use "other" only if var is set
\${!prefix*}       # names of vars starting with prefix
\${!ref}           # indirect: value of the var named in ref`,
            },
            {
              title: "Variable attributes",
              added: true,
              code: `readonly PI=3.14       # constant
declare -i n=5         # integer
declare -l lower="ABC" # auto-lowercase
declare -x VAR=1       # same as export
declare -p VAR         # show definition
local -n ref=$1        # nameref inside a function (bash 4.3+)`,
            },
            {
              title: "Floating point math",
              added: true,
              code: `echo "scale=2; 10/3" | bc      # 3.33
awk 'BEGIN{print 10/3}'        # 3.33333`,
              note: "Bash $(( )) is integer-only.",
            },
          ],
        },
        {
          title: "Arithmetic",
          snippets: [
            {
              title: "Arithmetic operators",
              code: `echo $((5 + 3))    # 8
echo $((10 % 3))   # 1
echo $((2 ** 8))   # 256
((count++))        # increment
((x += 5))         # compound assignment
let "y = x * 2"    # let works too
expr 5 + 3         # old external tool`,
              note: "$(( )) is faster and cleaner than let and expr.",
            },
            {
              title: "Arithmetic tests",
              added: true,
              code: `(( x > 10 )) && echo "big"
(( x % 2 == 0 )) && echo "even"
echo $(( RANDOM % 100 ))       # random 0-99
echo $(( 16#ff ))              # 255 (base conversion)`,
            },
          ],
        },
        {
          title: "Arrays (bash 4+)",
          snippets: [
            { title: "Declare indexed array", tag: "bash 4+", code: `fruits=("apple" "banana" "cherry")` },
            {
              title: "Access by index / all elements / length",
              code: `echo "\${fruits[0]}"    # apple
echo "\${fruits[@]}"    # all
echo "\${#fruits[@]}"   # length`,
            },
            { title: "Append to array", code: `fruits+=("mango")` },
            {
              title: "Loop over array",
              code: `for f in "\${fruits[@]}"; do
  echo "$f"
done`,
            },
            {
              title: "Associative array (dictionary)",
              tag: "bash 4+",
              code: `declare -A colors
colors[red]="#ff0000"
colors[blue]="#0000ff"
echo "\${colors[red]}"`,
              output: "#ff0000 (requires bash 4+)",
            },
            {
              title: "Loop over associative array keys",
              code: `for key in "\${!colors[@]}"; do
  echo "$key = \${colors[$key]}"
done`,
            },
            {
              title: "Slice, delete, indices",
              added: true,
              code: `echo "\${fruits[@]:1:2}"    # 2 items from index 1
echo "\${fruits[-1]}"       # last item
echo "\${!fruits[@]}"       # indices
unset 'fruits[1]'          # delete one element
[[ -v colors[red] ]] && echo "key exists"`,
            },
            {
              title: "Read lines into an array",
              added: true,
              code: `mapfile -t lines < file.txt        # also: readarray
mapfile -t files < <(find . -name "*.sh")
echo "\${#lines[@]} lines"`,
            },
          ],
        },
        {
          title: "Conditionals & Regex",
          snippets: [
            {
              title: "if / elif / else",
              code: `if [ "$x" -gt 10 ]; then
  echo "big"
elif [ "$x" -eq 10 ]; then
  echo "ten"
else
  echo "small"
fi`,
            },
            {
              title: "Inline conditionals",
              code: `[[ -f file ]] && echo "exists"
[[ -d dir ]] || mkdir dir`,
            },
            {
              title: "Common test flags",
              code: `[ -f file ]   # is regular file
[ -d path ]   # is directory
[ -z "$v" ]   # string is empty
[ -n "$v" ]   # string is non-empty`,
            },
            {
              title: "Integer comparison operators",
              lang: "plaintext",
              code: `-eq   equal to
-ne   not equal to
-lt   less than
-gt   greater than
-le   less than or equal
-ge   greater than or equal`,
            },
            {
              title: "String comparison operators",
              lang: "plaintext",
              code: `= or ==   strings are equal
!=        strings are not equal
<  >      sort order (inside [[ ]])
-z        string is empty
-n        string is not empty`,
            },
            {
              title: "File test operators",
              lang: "plaintext",
              code: `-f file   exists and is a regular file
-d file   directory exists
-e file   exists (any type)
-r file   readable
-w file   writable
-x file   executable
-s file   exists and size > 0
-L file   is a symbolic link
f1 -nt f2 f1 is newer than f2`,
            },
            {
              title: "Logical operators",
              code: `[[ -f file && -r file ]] && echo "readable file"
[[ ! -d dir ]] && mkdir dir
[[ $a == 1 || $b == 2 ]] && echo "either"
cmd1 && cmd2    # cmd2 only if cmd1 succeeds
cmd1 || cmd2    # cmd2 only if cmd1 fails`,
            },
            {
              title: "Regex match with =~",
              code: `if [[ "$email" =~ ^[a-z]+@[a-z]+\\.[a-z]+$ ]]; then
  echo "valid"
fi`,
              note: "[[ ]] required (not [ ]). Do not quote the regex on the right side.",
            },
            {
              title: "Capture regex groups via BASH_REMATCH",
              code: `str="2026-04-27"
[[ "$str" =~ ([0-9]{4})-([0-9]{2}) ]]
echo "\${BASH_REMATCH[1]}"  # 2026
echo "\${BASH_REMATCH[2]}"  # 04`,
            },
            {
              title: "[ ] vs [[ ]]",
              code: `[ "$s" = "x" ]             # POSIX, must quote vars
[[ $s == x ]]              # bash: safe with empty vars
[[ "$str" =~ ^[0-9]+$ ]] && echo "numeric"`,
              note: "[[ ]] supports regex, pattern matching and && / || inside, and handles empty variables safely.",
            },
            {
              title: "case statement",
              code: `case "$1" in
  start | up)
    echo "Starting..."
    ;;
  stop | down)
    echo "Stopping..."
    ;;
  *)
    echo "Usage: $0 {start|stop}"
    ;;
esac`,
              note: "Cleaner than chained if/elif when matching one variable against many patterns.",
            },
          ],
        },
        {
          title: "Loops",
          snippets: [
            { title: "for with brace expansion", code: `for i in {1..5}; do echo $i; done` },
            {
              title: "for over a list",
              code: `for fruit in apple banana cherry; do
  echo "$fruit"
done`,
            },
            { title: "C-style for", code: `for ((i=0; i<10; i++)); do echo "$i"; done` },
            {
              title: "for over files",
              code: `for f in *.txt; do
  echo "Processing: $f"
done`,
              note: "Quote \"$f\" to handle filenames with spaces.",
            },
            {
              title: "while loop",
              code: `n=5
while [ $n -gt 0 ]; do
  echo $n; ((n--))
done`,
            },
            {
              title: "until loop",
              code: `count=0
until [[ $count -ge 5 ]]; do
  echo "$count"
  ((count++))
done`,
              note: "Runs while the condition is false - the inverse of while.",
            },
            {
              title: "break and continue",
              code: `for i in {1..10}; do
  (( i == 3 )) && continue   # skip 3
  (( i == 6 )) && break      # stop at 6
  echo $i
done`,
            },
            {
              title: "Read file line by line (safe)",
              code: `while IFS= read -r line; do
  echo "$line"
done < file.txt`,
            },
            {
              title: "Loop over command output",
              added: true,
              code: `while IFS= read -r f; do
  echo "found $f"
done < <(find . -name "*.log")

for i in $(seq 0 2 10); do echo $i; done   # step by 2
while true; do date; sleep 5; done          # infinite loop`,
            },
            {
              title: "select menu",
              added: true,
              code: `select opt in start stop quit; do
  case $opt in
    quit) break ;;
    *) echo "You chose $opt" ;;
  esac
done`,
            },
          ],
        },
        {
          title: "Functions",
          snippets: [
            {
              title: "Define and call a function",
              code: `greet() {
  local name="$1"
  echo "Hello, $name"
}
greet "World"

function greet2 { echo "Hi $1"; }   # alternative syntax`,
            },
            {
              title: "Return value via stdout",
              code: `add() { echo $(($1 + $2)); }
result=$(add 3 5)
echo $result   # 8`,
              note: "return only sets an exit status (0-255), not a value. Check it with $?.",
            },
            {
              title: "Variable scope",
              code: `myfunc() {
  local x=10
  echo "$x"
}
# $x is unavailable here`,
              note: "All variables are global by default - even ones set inside functions.",
            },
            {
              title: "Return status for if",
              added: true,
              code: `is_root() { [[ $EUID -eq 0 ]]; }
if is_root; then echo "root"; fi

die() { echo "error: $*" >&2; exit 1; }
[[ -f config ]] || die "missing config"`,
            },
            {
              title: "Function introspection",
              added: true,
              code: `declare -f greet     # print function body
declare -F           # list function names
unset -f greet       # delete function
export -f greet      # make available to child bash`,
            },
          ],
        },
        {
          title: "Arguments & Input",
          snippets: [
            {
              title: "Script arguments",
              code: `echo "Script: $0"
echo "First arg: $1"
echo "All args: $@"
echo "Arg count: $#"
shift          # drop $1, shift the rest down
shift 2        # drop two`,
            },
            {
              title: "Flag parsing with getopts",
              code: `while getopts "f:vh" opt; do
  case $opt in
    f) file="$OPTARG" ;;
    v) verbose=true ;;
    h) usage ;;
    *) usage ;;
  esac
done
shift $((OPTIND - 1))    # remaining positional args`,
              note: "A colon after a letter (f:) means that flag takes a value.",
            },
            {
              title: "Read user input",
              added: true,
              code: `read -p "Your name: " name
read -sp "Password: " pass; echo   # silent
read -t 5 -p "Quick! " ans          # 5s timeout
read -n 1 -p "Continue? [y/N] " yn
read -r a b c <<< "1 2 3"           # split into vars`,
            },
            {
              title: "Confirm before continuing",
              added: true,
              code: `read -rp "Delete all? [y/N] " ans
[[ $ans =~ ^[Yy]$ ]] || exit 0`,
            },
          ],
        },
        {
          title: "Here-docs & Here-strings",
          snippets: [
            {
              title: "Here-doc (multi-line stdin)",
              code: `cat <<EOF
Hello $USER,
Today is $(date).
EOF`,
              note: "Variables and commands expand inside EOF. Use 'EOF' (quoted) to suppress.",
            },
            {
              title: "Here-doc to a file",
              code: `cat <<EOF > config.txt
host=localhost
port=8080
EOF`,
            },
            {
              title: "Indented here-doc",
              code: `if true; then
	cat <<-EOF
	tabs at line start are stripped
	EOF
fi`,
              note: "<<- strips leading tabs (not spaces).",
            },
            {
              title: "Here-string (single string to stdin)",
              code: `grep "hello" <<< "hello world"`,
              note: "Bash-specific (not POSIX). Feeds string directly as stdin.",
            },
            {
              title: "Process substitution",
              code: `diff <(ls dir1) <(ls dir2)`,
              note: "<(command) treats command output as a temporary file - use it where a filename is expected.",
            },
          ],
        },
        {
          title: "Subshells & grouping",
          snippets: [
            {
              title: "( ) vs { }",
              added: true,
              code: `(cd /tmp && ls)          # subshell: cd doesn't leak out
{ echo a; echo b; } > out.txt   # group in current shell
x=1; (x=2); echo $x      # 1`,
              note: "{ } needs spaces inside and a ; before the closing brace.",
            },
          ],
        },
        {
          title: "Globbing & brace expansion",
          snippets: [
            {
              title: "Brace expansion",
              code: `echo {a,b,c}.txt          # a.txt b.txt c.txt
mkdir project/{src,tests,docs}
echo {1..5}               # 1 2 3 4 5
echo {a..z}               # a b c d ... z
echo {01..10..2}          # 01 03 05 07 09
cp config.yaml{,.bak}     # quick backup trick`,
              note: "Brace expansion runs before any other expansion - no files need to exist.",
            },
            {
              title: "Glob patterns",
              added: true,
              code: `ls *.txt        # any chars
ls file?.txt    # exactly one char
ls [abc]*.txt   # one of a, b, c
ls [!a]*        # not starting with a`,
            },
            {
              title: "Glob options",
              added: true,
              code: `shopt -s globstar   # ** matches any depth:  ls **/*.ts
shopt -s nullglob   # unmatched glob expands to nothing
shopt -s dotglob    # * includes hidden files
shopt -s extglob    # !(*.log)  +(a|b)  @(x|y)
ls !(*.log)         # everything except .log files`,
            },
          ],
        },
        {
          title: "trap - Signal Handling",
          snippets: [
            {
              title: "Cleanup on exit (always runs)",
              code: `cleanup() { rm -f /tmp/my.lock; }
trap cleanup EXIT`,
              note: "Runs cleanup() on exit regardless of success, error, or Ctrl+C",
            },
            { title: "Handle Ctrl+C (SIGINT)", code: `trap 'echo "Interrupted"; exit 1' INT` },
            { title: "Trap on error with line number", code: `trap 'echo "Error on line $LINENO"' ERR` },
            { title: "Remove a trap", code: `trap - EXIT` },
            { title: "Common signal names", lang: "plaintext", code: `EXIT  INT  TERM  ERR  HUP` },
            {
              title: "Temp dir that cleans itself up",
              added: true,
              code: `tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT`,
            },
          ],
        },
        {
          title: "Debugging",
          snippets: [
            {
              title: "Error handling flags",
              code: `set -e           # exit on any error
set -u           # error on undefined variables
set -o pipefail  # catch errors in pipes
set -euo pipefail  # all three together (common pattern)`,
            },
            {
              title: "Debug a script",
              code: `bash -n script.sh    # syntax check only
bash -x script.sh    # trace execution
set -x               # enable trace inside script
set +x               # disable trace`,
              note: "ShellCheck catches bugs statically before you run anything - use it.",
            },
            {
              title: "Better trace output",
              added: true,
              code: `export PS4='+ \${BASH_SOURCE}:\${LINENO}: '
bash -x script.sh
shellcheck script.sh`,
            },
          ],
        },
        {
          title: "cron & crontab",
          snippets: [
            { title: "Edit crontab", code: `crontab -e` },
            { title: "List crontab", code: `crontab -l` },
            {
              title: "Crontab field order",
              lang: "plaintext",
              code: `# min hour dom month dow command
#  *   *    *    *    *  /path/script.sh`,
            },
            { title: "Every day at midnight", lang: "plaintext", code: `0 0 * * * /path/to/script.sh` },
            { title: "Every 15 minutes", lang: "plaintext", code: `*/15 * * * * /path/to/script.sh` },
            { title: "Shorthand aliases", lang: "plaintext", code: `@hourly  @daily  @weekly  @monthly  @reboot` },
            {
              title: "More schedules + logging",
              added: true,
              lang: "plaintext",
              code: `30 9 * * 1-5 /path/job.sh            # 9:30 on weekdays
0 */6 * * *  /path/job.sh            # every 6 hours
0 0 1 * *    /path/job.sh >> /var/log/job.log 2>&1   # monthly, logged`,
              note: "cron runs with a minimal PATH - use absolute paths in jobs. Still the simplest choice for one-line schedules and containers without systemd.",
            },
            {
              title: "systemd timers (modern alternative to cron)",
              added: true,
              code: `# /etc/systemd/system/backup.service
# [Service]
# Type=oneshot
# ExecStart=/usr/local/bin/backup.sh

# /etc/systemd/system/backup.timer
# [Timer]
# OnCalendar=daily
# Persistent=true
# [Install]
# WantedBy=timers.target

sudo systemctl daemon-reload
sudo systemctl enable --now backup.timer
systemctl list-timers
journalctl -u backup.service -n 50`,
              note: "Prefer timers when you need journal logs, Persistent= catch-up after downtime, or unit dependencies. Keep cron for simple one-liners and non-systemd hosts.",
            },
          ],
        },
        {
          title: "Bash 5+ extras",
          snippets: [
            {
              title: "Epoch time and wait -n",
              added: true,
              tag: "bash 5+",
              code: `echo $EPOCHSECONDS          # unix timestamp (bash 5.0+)
echo $EPOCHREALTIME         # with fractional seconds
cmd1 & cmd2 & wait -n       # wait for the next job to finish (5.1+)
wait -p pid -n              # also store that job's PID in $pid (5.1+)`,
            },
            {
              title: "Case transforms with @ operator",
              added: true,
              tag: "bash 4+/5+",
              code: `s="Hello"
echo "\${s@U}"    # HELLO  (uppercase)
echo "\${s@L}"    # hello  (lowercase)
echo "\${s@Q}"    # shell-quoted value, safe to reuse
echo "\${s@A}"    # assignment statement that recreates s`,
              note: "\${var^^} / \${var,,} still work. @U/@L/@Q are nicer when building safe eval-free strings.",
            },
          ],
        },
      ],
    },
    {
      id: "network",
      title: "Network",
      quick: [
        ["GET request", "curl https://api.example.com"],
        ["SSH in", "ssh user@host"],
        ["Copy over SSH", "scp file user@host:/path/"],
        ["Listening ports", "ss -tuln"],
      ],
      groups: [
        {
          title: "curl",
          snippets: [
            { title: "GET request", code: `curl https://api.example.com` },
            {
              title: "POST JSON body",
              code: `curl -X POST -H "Content-Type: application/json" \\
  -d '{"key":"value"}' https://api.example.com`,
            },
            { title: "Download file", code: `curl -O https://example.com/file.zip` },
            { title: "Follow redirects", code: `curl -L https://example.com` },
            { title: "Response headers only", code: `curl -I https://example.com` },
            { title: "Set Authorization header", code: `curl -H "Authorization: Bearer $TOKEN" https://api.example.com` },
            {
              title: "More curl",
              added: true,
              code: `curl -s url            # silent (no progress bar)
curl -fsSL url         # fail on HTTP errors, quiet, follow redirects
curl -o out.html url   # save with chosen name
curl -u user:pass url  # basic auth
curl -v url            # verbose: request + response
curl -w "%{http_code}\\n" -o /dev/null -s url   # just the status code
curl -F "file=@photo.png" url/upload            # multipart upload`,
            },
            {
              title: "wget",
              added: true,
              code: `wget https://example.com/file.zip
wget -c url           # resume download
wget -qO- url         # print to stdout`,
            },
          ],
        },
        {
          title: "Network Diagnostics",
          snippets: [
            { title: "Ping a host", code: `ping -c 4 google.com` },
            {
              title: "DNS lookup",
              code: `dig example.com +short     # preferred
host example.com           # short human-readable
resolvectl query example.com  # systemd-resolved hosts
nslookup example.com       # classic (still fine interactively)`,
              note: "Prefer dig/host/resolvectl in scripts. nslookup is fine for quick interactive checks.",
            },
            {
              title: "Show listening ports",
              code: `ss -tuln          # preferred (iproute2)
ss -tulpn         # include process names
# netstat -tuln   # classic; often missing on modern minimal installs`,
              note: "ss replaces netstat on current Linux.",
            },
            {
              title: "Show network interfaces",
              code: `ip addr show      # preferred
ip -br a          # compact one-line view
# ifconfig         # classic; deprecated, may need net-tools package`,
              note: "Use the ip command from iproute2. Avoid ifconfig on new systems.",
            },
            {
              title: "More diagnostics",
              added: true,
              code: `traceroute example.com      # route hops (or: traceroute -n)
nc -zv host 443             # is the port open?
lsof -i :3000               # who is using port 3000
ip route                    # routing table
curl -4 ifconfig.me         # public IPv4
curl -6 ifconfig.me         # public IPv6`,
            },
          ],
        },
        {
          title: "SSH & file transfer",
          snippets: [
            { title: "SSH into server", code: `ssh user@hostname` },
            {
              title: "Copy file over SSH",
              code: `# Still common; modern OpenSSH scp uses SFTP under the hood
scp file.txt user@host:/remote/path/
scp -r dir/ user@host:/remote/path/
# Prefer for sync / large / repeated transfers:
rsync -avz file.txt user@host:/remote/path/
# Interactive alternative:
sftp user@host`,
              note: "Legacy SCP protocol is deprecated. Current scp uses SFTP by default; rsync is usually the better tool for syncing.",
            },
            { title: "Sync directories (rsync)", code: `rsync -avz src/ user@host:/dest/` },
            {
              title: "SSH keys",
              added: true,
              code: `ssh-keygen -t ed25519 -C "you@example.com"   # preferred over RSA
chmod 600 ~/.ssh/id_ed25519
chmod 644 ~/.ssh/id_ed25519.pub
ssh-copy-id user@host        # install your key on the server
ssh -i ~/.ssh/id_ed25519 user@host  # use a specific key
ssh -p 2222 user@host        # custom port`,
              note: "Prefer ed25519. Older guides show id_rsa — still works, but don't create new RSA keys unless required.",
            },
            {
              title: "SSH config shortcuts",
              added: true,
              lang: "plaintext",
              code: `# ~/.ssh/config
Host prod
  HostName 203.0.113.10
  User deploy
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes
# then just: ssh prod`,
            },
            {
              title: "Tunnels and remote commands",
              added: true,
              code: `ssh -L 5432:localhost:5432 prod   # local port forward (DB access)
ssh -R 8080:localhost:3000 host   # expose local port remotely
ssh prod 'df -h'                  # run one command remotely
rsync -avz user@host:/logs/ ./logs/   # preferred for remote dirs
scp -r user@host:/logs ./logs         # classic alternative`,
            },
            {
              title: "rsync options",
              added: true,
              code: `rsync -avz --delete src/ dest/      # mirror (delete extras)
rsync -avzn src/ dest/              # dry run
rsync -avz --exclude node_modules src/ dest/
rsync -avz --progress --partial big.iso host:/tmp/
rsync -avz -e "ssh -p 2222" src/ user@host:/dest/`,
              note: "A trailing slash on src/ copies its contents, not the folder itself.",
            },
          ],
        },
      ],
    },
    {
      id: "permissions",
      title: "Permissions",
      quick: [
        ["Make executable", "chmod +x script.sh"],
        ["Standard file", "chmod 644 file"],
        ["Change owner", "chown user:group file"],
        ["Run as root", "sudo command"],
      ],
      groups: [
        {
          title: "chmod",
          snippets: [
            { title: "Make file executable", code: `chmod +x script.sh` },
            {
              title: "Owner read/write only (SSH keys)",
              code: `chmod 600 ~/.ssh/id_ed25519     # preferred modern key
chmod 600 ~/.ssh/id_rsa         # classic RSA private key`,
              output: "-rw------- required by SSH",
            },
            { title: "Standard file permissions", code: `chmod 644 file.txt`, output: "-rw-r--r--" },
            { title: "Standard script permissions", code: `chmod 755 script.sh`, output: "-rwxr-xr-x" },
            { title: "Recursive permission change", code: `chmod -R 755 mydir/` },
            { title: "Numeric reference", lang: "plaintext", code: `7=rwx  6=rw-  5=r-x  4=r--` },
            {
              title: "Symbolic mode",
              added: true,
              code: `chmod u+x file     # user add execute
chmod g-w file     # group remove write
chmod o=r file     # others read only
chmod a+r file     # everyone read
chmod u=rwx,g=rx,o= file`,
              note: "u=user g=group o=others a=all. Digits: r=4 w=2 x=1 summed per class.",
            },
            {
              title: "Reading ls -l permissions",
              added: true,
              lang: "plaintext",
              code: `-rwxr-xr-- 1 alice dev 1024 file
│└┬┘└┬┘└┬┘
│ │  │  └── others: r--
│ │  └───── group:  r-x
│ └──────── user:   rwx
└────────── type: - file, d dir, l link`,
            },
            {
              title: "Directories vs files, umask",
              added: true,
              code: `find . -type d -exec chmod 755 {} +   # dirs
find . -type f -exec chmod 644 {} +   # files
umask              # default mask, e.g. 0022
umask 077          # new files private to you`,
            },
          ],
        },
        {
          title: "chown & sudo",
          snippets: [
            { title: "Change owner and group", code: `chown user:group file.txt` },
            { title: "Recursive ownership change", code: `chown -R www-data:www-data /var/www/` },
            { title: "Run command as root", code: `sudo command` },
            { title: "Open root shell", code: `sudo -i` },
            {
              title: "Show current user and groups",
              code: `id`,
              output: "uid=1000(user) gid=1000(user) groups=1000(user),27(sudo)",
            },
            {
              title: "Users and groups",
              added: true,
              code: `whoami                     # current user
sudo -u postgres psql      # run as another user
chgrp dev file.txt         # change group only
groups                     # your groups
sudo usermod -aG docker $USER   # add yourself to a group
passwd                     # change your password
su - otheruser             # switch user`,
            },
          ],
        },
      ],
    },
    {
      id: "archive",
      title: "Archive",
      quick: [
        ["Create .tar.gz", "tar -czf a.tar.gz dir/"],
        ["Extract .tar.gz", "tar -xzf a.tar.gz"],
        ["Zip a folder", "zip -r a.zip dir/"],
        ["Unzip", "unzip a.zip"],
      ],
      groups: [
        {
          title: "tar",
          snippets: [
            {
              title: "Create .tar.gz archive",
              code: `tar -czf archive.tar.gz mydir/`,
              note: "-c create  -z gzip  -f filename  (add -v for verbose)",
            },
            { title: "Extract .tar.gz archive", code: `tar -xzf archive.tar.gz` },
            { title: "Extract to specific directory", code: `tar -xzf archive.tar.gz -C /target/dir/` },
            { title: "List archive contents", code: `tar -tzf archive.tar.gz` },
            { title: "Create .tar.bz2 (better compression)", code: `tar -cjf archive.tar.bz2 mydir/` },
            {
              title: "Create .tar.xz / .tar.zst",
              code: `tar -cJf archive.tar.xz mydir/     # xz: smaller, slower
tar --zstd -cf archive.tar.zst mydir/  # zstd: fast + strong (modern default)`,
              note: "Prefer zstd for new archives when available. gzip stays the most portable. xz wins on size when CPU time is cheap.",
            },
            {
              title: "More tar",
              added: true,
              code: `tar -xf archive.tar.any            # auto-detects compression
tar -czf a.tar.gz --exclude=node_modules src/
tar -xzf a.tar.gz path/in/archive  # extract one file
tar --use-compress-program=zstd -cf a.tar.zst dir/`,
            },
          ],
        },
        {
          title: "gzip, zstd & zip",
          snippets: [
            { title: "Compress a file", code: `gzip file.txt`, note: "Produces file.txt.gz and removes original" },
            { title: "Decompress", code: `gunzip file.txt.gz` },
            { title: "Compress keeping original", code: `gzip -k file.txt` },
            { title: "Read compressed without extracting", code: `zcat file.txt.gz`, note: "Also: zgrep, zless" },
            {
              title: "zstd (modern alternative to gzip)",
              added: true,
              code: `zstd file.txt                 # → file.txt.zst (keeps original by default)
zstd -d file.txt.zst          # decompress
zstd -19 --ultra big.bin      # max compression
zstdmt -T0 file.txt           # use all CPU cores
zstdcat file.txt.zst          # read without extracting`,
              note: "Usually much faster than gzip/xz at similar or better ratios. Great default for backups and logs.",
            },
            { title: "Create zip archive", code: `zip -r archive.zip mydir/` },
            { title: "Extract zip archive", code: `unzip archive.zip`, note: "unzip archive.zip -d dir/ to choose a target" },
            { title: "List zip contents", code: `unzip -l archive.zip` },
          ],
        },
      ],
    },
    {
      id: "config",
      title: "Config & Aliases",
      quick: [
        ["New terminal loads", "~/.bashrc"],
        ["Login / SSH loads", "~/.bash_profile"],
        ["Add alias", "alias ll='ls -la'"],
        ["Reload config", "source ~/.bashrc"],
      ],
      groups: [
        {
          title: "Configuration files",
          snippets: [
            {
              title: "Which file loads when",
              lang: "plaintext",
              code: `~/.bashrc         interactive non-login shell (new terminal tab)
~/.bash_profile   login shell (SSH, first login)
~/.bash_logout    on logout
~/.bash_history   stores command history`,
              note: "SSH sessions load ~/.bash_profile - a common source of \"my alias works locally but not on the server\".",
            },
            {
              title: "Load .bashrc from .bash_profile",
              added: true,
              code: `# in ~/.bash_profile
[[ -f ~/.bashrc ]] && source ~/.bashrc`,
            },
            { title: "Apply changes without reopening", added: true, code: `source ~/.bashrc` },
            {
              title: "Useful .bashrc settings",
              added: true,
              code: `HISTSIZE=10000
HISTFILESIZE=20000
HISTCONTROL=ignoreboth:erasedups
shopt -s histappend        # don't overwrite history
shopt -s cdspell           # fix small cd typos
export EDITOR=vim
PS1='\\u@\\h:\\w\\$ '         # prompt: user@host:dir$`,
            },
          ],
        },
        {
          title: "Aliases",
          snippets: [
            {
              title: "Create aliases",
              code: `alias ll='ls -la'
alias gs='git status'
alias ..='cd ..'`,
              note: "Add aliases to ~/.bashrc for persistence.",
            },
            {
              title: "Remove and inspect aliases",
              code: `unalias ll      # remove one
unalias -a      # remove all
alias           # list all
\\ls             # bypass alias once`,
            },
          ],
        },
      ],
    },
    {
      id: "shortcuts",
      title: "Shortcuts",
      quick: [
        ["Start / end of line", "Ctrl+A / Ctrl+E"],
        ["Cut word", "Ctrl+W"],
        ["Clear screen", "Ctrl+L"],
        ["Search history", "Ctrl+R"],
      ],
      groups: [
        {
          title: "Keyboard Shortcuts",
          snippets: [
            { title: "Move to beginning of line", lang: "plaintext", code: `Ctrl+A` },
            { title: "Move to end of line", lang: "plaintext", code: `Ctrl+E` },
            { title: "Delete word before cursor", lang: "plaintext", code: `Ctrl+W` },
            { title: "Cut to end of line", lang: "plaintext", code: `Ctrl+K` },
            { title: "Cut to start of line", lang: "plaintext", code: `Ctrl+U` },
            { title: "Paste last cut text", lang: "plaintext", code: `Ctrl+Y` },
            { title: "Clear terminal screen", lang: "plaintext", code: `Ctrl+L`, note: "Clears the screen without wiping history" },
            { title: "Interrupt current process", lang: "plaintext", code: `Ctrl+C` },
            { title: "Suspend current process", lang: "plaintext", code: `Ctrl+Z` },
            { title: "Close the session / end input", lang: "plaintext", code: `Ctrl+D` },
            { title: "Reverse history search", lang: "plaintext", code: `Ctrl+R` },
            { title: "Move one word forward", lang: "plaintext", code: `Alt+F` },
            { title: "Move one word backward", lang: "plaintext", code: `Alt+B` },
            { title: "Delete word forward", lang: "plaintext", code: `Alt+D` },
            {
              title: "More shortcuts",
              added: true,
              lang: "plaintext",
              code: `Alt+.        insert last argument of previous command
Ctrl+_       undo last edit
Ctrl+X Ctrl+E  edit current command in $EDITOR
Ctrl+T       swap two characters
Alt+U / Alt+L  uppercase / lowercase word
Tab Tab      show completions
Ctrl+S / Ctrl+Q  freeze / unfreeze output`,
            },
          ],
        },
        {
          title: "Useful One-liners",
          snippets: [
            { title: "Count lines in file", code: `wc -l file.txt` },
            { title: "Top 10 largest files", code: `du -ah . | sort -rh | head -10` },
            { title: "Kill process on port 3000", code: `kill $(lsof -t -i:3000)` },
            { title: "Repeat command every 2 seconds", code: `watch -n 2 df -h` },
            { title: "Run only if previous succeeded", code: `make && ./run.sh` },
            { title: "Timestamped backup", code: `cp file.txt "file.txt.$(date +%Y%m%d_%H%M%S)"` },
            { title: "Generate random password", code: `openssl rand -base64 32` },
            { title: "Time how long a command takes", code: `time ./my-script.sh`, output: "real 0m1.234s user 0m0.987s sys 0m0.247s" },
            {
              title: "More one-liners",
              added: true,
              code: `history | awk '{print $2}' | sort | uniq -c | sort -rn | head   # most used commands
for f in *.jpeg; do mv "$f" "\${f%.jpeg}.jpg"; done              # bulk rename
grep -rl "old" . | xargs sed -i 's/old/new/g'                    # replace across files
find . -name "*.log" -mtime +7 -delete                           # delete logs > 7 days
ps aux --sort=-%mem | head                                       # top memory users
python3 -m http.server 8000                                      # serve current dir
date +%s                                                         # unix timestamp
date -d @1700000000                                              # timestamp → date`,
            },
          ],
        },
      ],
    },
  ],
};
