## Guide

This Bash cheat sheet covers what you need to work efficiently in the terminal, from basic navigation to advanced scripting patterns. Bash is the default shell on most Linux systems, and it's also a full scripting language. Knowing it well saves hours.

**What's inside:**

- **Basics:** navigation, environment variables, history and help
- **Files & Dirs:** create, delete, copy, move, find and inspect files
- **Text & Search:** grep, sed, awk, xargs, pipes and redirection
- **Processes:** running processes, background jobs and signals
- **Scripting:** variables, arrays, loops, functions, conditionals, here-docs, trap and cron
- **Network:** curl, SSH, SCP, rsync and diagnostics
- **Permissions:** chmod, chown and sudo
- **Archive:** tar, gzip, zip and extraction
- **Config & Aliases:** `.bashrc`, `.bash_profile` and aliases
- **Shortcuts:** keyboard shortcuts and one-liners

**Who it's for:** developers, sysadmins and DevOps engineers who work in the terminal daily, and anyone writing automation scripts or managing servers. Snippets are copy-ready; many show the expected output. Badges mark commands that are GNU-specific or need bash 4+.

### What is Bash

Bash is the Bourne-Again SHell, a Unix shell and command language that ships as the default login shell on most Linux distributions. It works both as an interactive command-line interface and as a scripting engine for automating tasks.

Brian Fox developed Bash for the GNU Project in 1989. It replaced the original Bourne Shell (`sh`) while staying backward compatible with POSIX.

### How Bash differs from other shells

- **sh:** Bash adds arrays, arithmetic expansion and command history, which `sh` lacks.
- **Zsh:** smarter tab completion and plugin ecosystems (Oh My Zsh). Default on macOS.
- **Fish:** syntax highlighting and autosuggestions out of the box, but breaks POSIX compatibility.

Bash stays the safest choice for portable scripts across Linux, macOS and Windows Subsystem for Linux (WSL).

### Syntax basics

**Shebang:** `#!/bin/bash` (or `#!/usr/bin/env bash`) goes on the first line of a script. It tells the OS to use bash, not whatever shell the user runs. Without it the script may run under `sh` and break bash-specific syntax.

**Comments:** single-line comments start with `#`. Multi-line comments use the `: '...'` workaround, which isn't a true comment block but is widely used.

**Quoting rules:**

- Single quotes `'...'`: literal string, no expansion
- Double quotes `"..."`: allows `$variable` and command substitution
- Backticks: old-style command substitution (prefer `$(cmd)`)
- Backslash `\`: escapes a single character

### Variables

```bash
NAME="John"
echo "$NAME"     # John
echo "${NAME}!"  # John!
NAME = "John"    # Error - no spaces around =
```

Always quote variables: `"$NAME"` prevents word splitting and glob expansion.

- **Local (shell) variables:** exist only in the current shell session
- **Environment variables:** `export VAR=value`, inherited by child processes
- **Special variables:** `$0` script name, `$1`–`$9` positional args, `$#` arg count, `$@` all args, `$?` last exit code, `$$` current PID, `$!` last background PID
- **Read-only variables:** `readonly VAR=value`

### String manipulation

Bash handles basic string operations through parameter expansion, without external tools.

| Operation | Syntax | Result |
| --- | --- | --- |
| Length | `${#var}` | character count |
| Substring | `${var:2:4}` | 4 chars from offset 2 |
| Replace first | `${var/old/new}` | one substitution |
| Replace all | `${var//old/new}` | all matches |
| Strip prefix | `${var#prefix}` | removes shortest match (`##` = longest) |
| Strip suffix | `${var%suffix}` | removes shortest match (`%%` = longest) |
| Uppercase | `${var^^}` | all caps |
| Lowercase | `${var,,}` | all lowercase |
| Default | `${var:-default}` | fallback if unset or empty |

### Operators

Use `$(( ))` for integer math; `let` and `expr` work too, but `$(( ))` is faster and cleaner.

`[ ]` is POSIX-compatible. `[[ ]]` is bash-specific: safer, supports regex with `=~`, and doesn't require quoting variables.

| Integer | Meaning | String | Meaning |
| --- | --- | --- | --- |
| `-eq` | equal | `=` / `==` | equal |
| `-ne` | not equal | `!=` | not equal |
| `-lt` | less than | `-z` | empty |
| `-gt` | greater than | `-n` | not empty |
| `-le` | less or equal | | |
| `-ge` | greater or equal | | |

| File test | True when |
| --- | --- |
| `-f file` | exists and is a regular file |
| `-d file` | directory exists |
| `-e file` | exists (any type) |
| `-r` / `-w` / `-x` | readable / writable / executable |
| `-s file` | exists and size > 0 |

Inside `[[ ]]`, combine tests with `&&` (AND), `||` (OR) and `!` (NOT). Between commands, `cmd1 && cmd2` runs `cmd2` only if `cmd1` succeeds, and `cmd1 || cmd2` only if it fails.

### Control flow

- **if / elif / else:** close with `fi`. Use `&&` and `||` for short inline conditionals.
- **for:** iterate over a list, a range (`{1..5}`), C-style (`for ((i=0; i<10; i++))`), or an array (`"${arr[@]}"`).
- **while / until:** `while` runs while the condition is true; `until` runs while it's false.
- **break / continue:** exit the loop early or skip to the next iteration.
- **case:** cleaner than chained `if/elif` when matching one variable against many patterns. Each branch ends with `;;`, and `*)` is the default.

### Functions

Define with `name() { ... }` or `function name { ... }`. Parameters arrive as `$1`, `$2` and so on; there's no argument declaration.

`return` only sets an exit status (0–255), not a value. To get output, `echo` it and capture with `result=$(myfunc)`. Check status with `$?`.

All variables are global by default, even ones set inside functions. Use `local` to restrict scope.

### Input and output

`|` passes the stdout of one command as stdin to the next. Pipes chain commands; redirections connect commands to files.

Heredocs (`<<EOF`) pass multi-line input to commands, which is handy for generating config files or SQL inside scripts. `<<-EOF` strips leading tabs so you can indent the content. Quote the delimiter (`<<'EOF'`) to stop variable expansion.

Process substitution, `<(command)`, treats a command's output as a temporary file. Use it where a filename is expected but you only have command output, for example `diff <(ls dir1) <(ls dir2)`.

### Processes

`ps aux` lists processes, `kill PID` sends SIGTERM, and `kill -9 PID` force-kills. `nohup cmd &` keeps a command running after logout. Find a PID with `pgrep name` or `ps aux | grep name`.

`cmd &` runs in the background, `jobs` lists jobs, `fg %1` / `bg %1` move them to the foreground or background. `Ctrl+Z` suspends the foreground process and `Ctrl+C` terminates it.

### Scripting patterns

**Arguments:** `$0`, `$1`, `$@`, `$#`. `shift` drops `$1` and moves the rest down. Use `getopts` for flags.

**Error handling:** `set -euo pipefail` exits on errors, catches undefined variables and stops silent pipe failures. Add `trap '...' ERR` for error reporting and `trap cleanup EXIT` for cleanup.

**Debugging:** `bash -n script.sh` checks syntax only, `bash -x script.sh` traces execution, and `set -x` / `set +x` toggle tracing inside a script. ShellCheck catches bugs before you run anything.

**`[ ]` vs `[[ ]]`:** `[ ]` is POSIX-portable but fragile, since unquoted variables cause word splitting. `[[ ]]` supports `=~` regex, handles empty variables safely, and is the right choice in bash scripts.

### Configuration files

| File | Loaded when |
| --- | --- |
| `~/.bashrc` | interactive non-login shell (new terminal tab) |
| `~/.bash_profile` | login shell (SSH, first login) |
| `~/.bash_logout` | on logout |
| `~/.bash_history` | stores command history |

Most desktop terminals load `~/.bashrc`. SSH sessions load `~/.bash_profile`, which is why an alias can work locally but not on the server. Source `~/.bashrc` from `~/.bash_profile` to get both.

Add aliases (`alias ll='ls -la'`) to `~/.bashrc` to keep them. `unalias ll` removes one; `unalias -a` removes all.

### Brace expansion

`echo {a,b,c}.txt` gives `a.txt b.txt c.txt`, `mkdir project/{src,tests,docs}` creates three folders, and `cp config.yaml{,.bak}` is a quick backup. Brace expansion runs before every other expansion, so no files need to exist. It works anywhere a list of values is needed.

## FAQ

### What is a bash cheat sheet used for?

A quick reference for bash commands, syntax and scripting patterns. It keeps the most-used commands in one place so you don't have to dig through man pages.

### What are the most important bash commands to know?

`ls`, `cd`, `cp`, `mv`, `rm`, `find`, `grep`, `chmod` and `echo` cover most daily terminal work. For scripting, add `if`, `for`, `while`, `case` and functions.

### What is the difference between bash and shell scripting?

Shell scripting is the broad idea of writing scripts for any Unix shell. Bash scripting uses the Bourne-Again SHell specifically, which adds arrays, arithmetic expansion and `[[ ]]` beyond POSIX `sh`.

### How do I run a bash script?

`chmod +x script.sh`, then `./script.sh`. Or run `bash script.sh`, which needs no execute permission. Start scripts with a shebang line.

### What does `$?` mean in bash?

The exit code of the last command. `0` means success; anything else means failure.

### What is the difference between single and double quotes in bash?

Single quotes keep every character literal. Double quotes allow `$variable` and `$(command)` substitution but still protect spaces and most special characters.

### How do I debug a bash script?

Run `bash -x script.sh` to trace each command. Add `set -euo pipefail` at the top to catch errors early, and run ShellCheck before running the script.

### What are bash special variables?

`$0` (script name), `$1`–`$9` (positional arguments), `$#` (argument count), `$@` (all arguments), `$$` (current PID) and `$!` (last background PID). The shell sets them automatically.

### How do I loop through files in bash?

```bash
for file in *.txt; do
  echo "$file"
done
```

Quote `"$file"` inside the loop so filenames with spaces work.

### What is the safest way to write bash scripts?

Start with `set -euo pipefail`, use `[[ ]]` instead of `[ ]`, quote every variable, add a `trap` for cleanup, and run ShellCheck before deploying.

### What is the difference between `$@` and `$*`?

Quoted, `"$@"` expands to each argument as a separate word, keeping arguments with spaces intact. `"$*"` joins all arguments into one string. Use `"$@"` to pass arguments through.

### Why does my cron job work manually but not in cron?

cron runs with a minimal environment: a short `PATH`, no `.bashrc` and a different working directory. Use absolute paths, set the variables you need inside the script, and redirect output to a log file to see errors.
