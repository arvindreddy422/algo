export type Issue = { line: number; severity: "error" | "warn"; message: string };

const SAMPLE = `package main

import (
	"fmt"
	"net/http"
	"os"
	"sync"
)

type Counter struct {
	mu sync.Mutex
	n  map[string]int
}

func (c Counter) Inc(key string) {
	c.mu.Lock()
	c.n[key]++
	c.mu.Unlock()
}

func load(urls []string) error {
	var seen map[string]bool
	var wg sync.WaitGroup
	for _, u := range urls {
		resp, err := http.Get(u)
		if err == os.ErrNotExist {
			continue
		}
		defer resp.Body.Close()
		seen[u] = true
		go func() {
			wg.Add(1)
			defer wg.Done()
		}()
	}
	f, err := os.Open("log.txt")
	defer f.Close()
	if err != nil {
		return fmt.Errorf("open log: %v", err)
	}
	n := len(urls)
	fmt.Println("loaded " + string(n))
	return nil
}
`;

export function sampleGo(): string {
  return SAMPLE;
}

export function lintGo(src: string): Issue[] {
  const issues: Issue[] = [];
  const lines = src.split("\n");
  const mutexTypes = new Set<string>();
  const structRe = /type\s+(\w+)\s+struct\s*\{([^}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = structRe.exec(src))) {
    if (/sync\.(RW)?Mutex/.test(m[2])) mutexTypes.add(m[1]);
  }
  const methodRe = /func\s+\(\s*\w+\s+(\*?)(\w+)\s*\)/g;
  while ((m = methodRe.exec(src))) {
    if (!m[1] && mutexTypes.has(m[2])) {
      issues.push({
        line: lineOf(src, m.index),
        severity: "error",
        message: `Value receiver copies ${m[2]}, which contains a mutex. Use a pointer receiver.`,
      });
    }
  }

  const nilMaps = new Set<string>();
  lines.forEach((line, i) => {
    const decl = /^\s*var\s+(\w+)\s+map\[/.exec(line);
    if (decl && !line.includes("=")) nilMaps.add(decl[1]);
  });
  lines.forEach((line, i) => {
    const code = stripComment(line);
    for (const name of nilMaps) {
      if (new RegExp(`\\b${name}\\s*\\[[^\\]]*\\]\\s*=[^=]`).test(code)) {
        issues.push({
          line: i + 1,
          severity: "error",
          message: `${name} is a nil map. make it or use a literal before writing.`,
        });
      }
    }
    if (/\bstring\s*\(\s*(len\s*\(|[a-zA-Z_]\w*)\s*\)/.test(code) && !/string\s*\(\s*['"]/.test(code)) {
      issues.push({
        line: i + 1,
        severity: "warn",
        message: "string(integer) is the rune with that code point, not decimal text. Use strconv.Itoa or fmt.Sprint.",
      });
    }
  });

  issues.push(...defersInLoops(src));

  if (/go\s+func\s*\([^)]*\)\s*\{[^}]*\bwg\.Add\s*\(/.test(src.replace(/\n/g, " "))) {
    const idx = src.search(/wg\.Add\s*\(/);
    issues.push({
      line: lineOf(src, idx),
      severity: "error",
      message: "WaitGroup.Add inside the goroutine can run after Wait. Call Add before go, or use WaitGroup.Go (Go 1.25).",
    });
  }

  for (let i = 0; i < lines.length; i++) {
    const open = /(os\.(Open|Create|OpenFile)|http\.Get)\s*\(/.test(lines[i]);
    if (!open) continue;
    const window = lines.slice(i, i + 4).map(stripComment);
    const deferClose = window.findIndex((l, j) => j > 0 && /defer\s+.+\.Close\s*\(/.test(l));
    const errCheck = window.findIndex((l, j) => j > 0 && /if\s+err\s*!=\s*nil/.test(l));
    if (deferClose > 0 && (errCheck < 0 || deferClose < errCheck)) {
      issues.push({
        line: i + 1 + deferClose,
        severity: "error",
        message: "Close is deferred before the error is checked. A failed Open or Get leaves a nil value, and Close panics.",
      });
    }
    if (/http\.Get\s*\(/.test(lines[i]) && errCheck < 0) {
      issues.push({
        line: i + 1,
        severity: "error",
        message: "http.Get's error is not handled before the response is used. A non-nil error means resp is nil.",
      });
    }
  }

  lines.forEach((line, i) => {
    if (/fmt\.Errorf\s*\(/.test(line) && /%v/.test(line) && !/%w/.test(line) && /\berr\b/.test(line)) {
      issues.push({
        line: i + 1,
        severity: "warn",
        message: "Errorf with %v drops the error chain. Use %w when the argument is an error you want errors.Is to find.",
      });
    }
  });

  return issues.sort((a, b) => a.line - b.line || a.message.localeCompare(b.message));
}

function stripComment(line: string) {
  return line.replace(/\/\/.*$/, "");
}

function defersInLoops(src: string): Issue[] {
  const issues: Issue[] = [];
  let depth = 0;
  let line = 1;
  const loops: number[] = [];
  const funcs: number[] = [];
  let pending: "for" | "func" | null = null;
  let quote: '"' | "'" | "`" | null = null;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === "\n") line++;
    if (quote) {
      if (c === "\\" && quote !== "`") i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      quote = c;
      continue;
    }
    if (c === "{") {
      depth++;
      if (pending === "func") funcs.push(depth);
      else if (pending === "for") loops.push(depth);
      pending = null;
      continue;
    }
    if (c === "}") {
      depth = Math.max(0, depth - 1);
      while (loops.length && loops[loops.length - 1] > depth) loops.pop();
      while (funcs.length && funcs[funcs.length - 1] > depth) funcs.pop();
      continue;
    }
    if (!/[A-Za-z_]/.test(c)) continue;
    let j = i + 1;
    while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++;
    const word = src.slice(i, j);
    if (word === "for") pending = "for";
    else if (word === "func") pending = "func";
    else if (word === "defer") {
      const loopDepth = loops.length ? loops[loops.length - 1] : -1;
      const funcDepth = funcs.length ? funcs[funcs.length - 1] : -1;
      if (loopDepth > funcDepth) {
        issues.push({
          line,
          severity: "warn",
          message: "defer inside a loop runs when the function returns, not each iteration. Move the body into its own function.",
        });
      }
    }
    i = j - 1;
  }
  return issues;
}

function lineOf(src: string, index: number) {
  if (index < 0) return 1;
  return src.slice(0, index).split("\n").length;
}

const VERBS = new Set("vTtbdoxXUOEeEfFgGsqcpw".split(""));

export function checkPrintf(src: string): string {
  const calls = findFormatCalls(src);
  if (calls.length === 0) {
    if (src.includes("%")) {
      const r = countVerbs(src);
      return [`Treating the whole input as a format string.`, ...r.notes, `Verbs: ${r.needed}. No arguments were parsed.`].join("\n");
    }
    return "No Printf, Sprintf, Errorf, Fprintf, or Appendf call found.";
  }
  const out: string[] = [];
  for (const call of calls) {
    const r = countVerbs(call.format);
    const problems = [...r.notes];
    if (call.name !== "Errorf" && call.format.includes("%w")) {
      problems.push("%w is only valid in fmt.Errorf");
    }
    if (!r.indexed && call.args !== r.needed) {
      problems.push(`${call.args} argument${call.args === 1 ? "" : "s"} for ${r.needed} verb slot${r.needed === 1 ? "" : "s"}`);
    }
    if (r.indexed && call.args < r.needed) {
      problems.push(`explicit indexes need at least ${r.needed} arguments, found ${call.args}`);
    }
    out.push(`line ${call.line}: ${call.name}(${JSON.stringify(call.format).slice(1, -1) || call.format})`);
    out.push(problems.length ? problems.map((p) => `  ${p}`).join("\n") : "  verbs match the arguments");
  }
  return out.join("\n");
}

type Call = { name: string; format: string; args: number; line: number };

function findFormatCalls(src: string): Call[] {
  const calls: Call[] = [];
  const re = /\b(?:fmt\.)?(Printf|Sprintf|Errorf|Fprintf|Appendf)\s*\(/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const name = m[1];
    const open = m.index + m[0].length - 1;
    const close = matchParen(src, open);
    if (close < 0) continue;
    const inside = src.slice(open + 1, close);
    const args = splitArgs(inside);
    const formatIndex = name === "Fprintf" || name === "Appendf" ? 1 : 0;
    const formatArg = args[formatIndex] ?? "";
    const format = readString(formatArg);
    if (format == null) continue;
    calls.push({
      name,
      format,
      args: Math.max(0, args.length - formatIndex - 1),
      line: lineOf(src, m.index),
    });
    re.lastIndex = close + 1;
  }
  return calls;
}

function countVerbs(format: string): { needed: number; indexed: boolean; notes: string[] } {
  const notes: string[] = [];
  let i = 0;
  let sequential = 0;
  let maxIndex = 0;
  let indexed = false;
  while (i < format.length) {
    if (format[i] !== "%") {
      i++;
      continue;
    }
    if (format[i + 1] === "%") {
      i += 2;
      continue;
    }
    i++;
    let index: number | null = null;
    if (format[i] === "[") {
      const hit = /^\[(\d+)\]/.exec(format.slice(i));
      if (!hit) {
        notes.push("broken explicit index");
        break;
      }
      index = Number(hit[1]);
      maxIndex = Math.max(maxIndex, index);
      indexed = true;
      i += hit[0].length;
    }
    while (i < format.length && "#+- 0".includes(format[i])) i++;
    let stars = 0;
    if (format[i] === "*") {
      stars++;
      i++;
    } else while (i < format.length && /\d/.test(format[i])) i++;
    if (format[i] === ".") {
      i++;
      if (format[i] === "*") {
        stars++;
        i++;
      } else while (i < format.length && /\d/.test(format[i])) i++;
    }
    const verb = format[i];
    if (!verb || !VERBS.has(verb)) {
      notes.push(`unknown verb %${verb ?? ""}`);
      if (verb) i++;
      continue;
    }
    i++;
    if (index == null) sequential += 1 + stars;
    else sequential += stars;
  }
  return { needed: Math.max(sequential, maxIndex), indexed, notes };
}

function matchParen(src: string, open: number) {
  let depth = 0;
  let quote: '"' | "'" | "`" | null = null;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === "\\" && quote !== "`") {
        i++;
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      quote = c;
      continue;
    }
    if (c === "(") depth++;
    else if (c === ")") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitArgs(s: string) {
  const args: string[] = [];
  let cur = "";
  let depth = 0;
  let quote: '"' | "'" | "`" | null = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      cur += c;
      if (c === "\\" && quote !== "`") {
        cur += s[++i] ?? "";
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      quote = c;
      cur += c;
      continue;
    }
    if (c === "(" || c === "{" || c === "[") depth++;
    else if (c === ")" || c === "}" || c === "]") depth--;
    if (c === "," && depth === 0) {
      args.push(cur.trim());
      cur = "";
      continue;
    }
    cur += c;
  }
  if (cur.trim()) args.push(cur.trim());
  return args;
}

function readString(arg: string): string | null {
  const t = arg.trim();
  if (t.startsWith("`") && t.endsWith("`")) return t.slice(1, -1);
  if (t.startsWith('"') && t.endsWith('"')) {
    try {
      return JSON.parse(t);
    } catch {
      return t.slice(1, -1).replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    }
  }
  return null;
}

export type JsonOpts = { omitempty: boolean; omitzero: boolean; pointers: boolean };

export function jsonToGo(src: string, opts: JsonOpts): string {
  let value: unknown;
  try {
    value = JSON.parse(src);
  } catch (err) {
    return `Not JSON: ${err instanceof Error ? err.message : String(err)}`;
  }
  const structs: string[] = [];
  const seen = new Map<string, string>();
  const root = infer(value, "Root", structs, seen, opts, true);
  if (structs.length === 0) return `type Root ${root}`;
  return [...structs].reverse().join("\n\n");
}

function infer(value: unknown, name: string, structs: string[], seen: Map<string, string>, opts: JsonOpts, root: boolean): string {
  if (value === null) return "any";
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]any";
    if (value.every((v) => v && typeof v === "object" && !Array.isArray(v))) {
      const elem = structName(name.endsWith("s") ? name.slice(0, -1) : name + "Item");
      buildStruct(elem, value as Record<string, unknown>[], structs, seen, opts);
      return "[]" + elem;
    }
    const inner = infer(value[0], name + "Item", structs, seen, opts, false);
    return "[]" + inner;
  }
  if (typeof value === "object") {
    const typeName = root ? "Root" : structName(name);
    buildStruct(typeName, [value as Record<string, unknown>], structs, seen, opts);
    return typeName;
  }
  if (typeof value === "string") return "string";
  if (typeof value === "boolean") return "bool";
  if (typeof value === "number") return Number.isInteger(value) ? "int" : "float64";
  return "any";
}

function buildStruct(name: string, objects: Record<string, unknown>[], structs: string[], seen: Map<string, string>, opts: JsonOpts) {
  const keys: string[] = [];
  for (const obj of objects) {
    for (const key of Object.keys(obj)) if (!keys.includes(key)) keys.push(key);
  }
  const lines = keys.map((key) => {
    const samples = objects.map((o) => o[key]).filter((v) => v !== undefined);
    const present = samples.find((v) => v !== null);
    let typ = present === undefined ? "any" : infer(present, goName(key), structs, seen, opts, false);
    if (opts.pointers && !typ.startsWith("[]") && !typ.startsWith("map[")) typ = "*" + typ;
    const tagParts = [key];
    if (opts.omitempty) tagParts.push("omitempty");
    if (opts.omitzero) tagParts.push("omitzero");
    return `\t${goName(key)} ${typ} \`json:"${tagParts.join(",")}"\``;
  });
  const body = `type ${name} struct {\n${lines.join("\n")}\n}`;
  if (seen.get(name) === body) return;
  seen.set(name, body);
  structs.push(body);
}

function structName(name: string) {
  const cleaned = goName(name);
  return cleaned || "Item";
}

function goName(key: string) {
  const parts = key.split(/[^A-Za-z0-9]+/).filter(Boolean);
  let name = parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("");
  if (!name) name = "Field";
  if (/^\d/.test(name)) name = "N" + name;
  return name;
}

const STRFTIME: Record<string, string> = {
  "%Y": "2006",
  "%y": "06",
  "%m": "01",
  "%d": "02",
  "%e": "_2",
  "%H": "15",
  "%I": "03",
  "%M": "04",
  "%S": "05",
  "%p": "PM",
  "%P": "pm",
  "%a": "Mon",
  "%A": "Monday",
  "%b": "Jan",
  "%B": "January",
  "%z": "-0700",
  "%Z": "MST",
  "%j": "002",
  "%%": "%",
};

const JAVA: [string, string][] = [
  ["yyyy", "2006"],
  ["yy", "06"],
  ["MMMM", "January"],
  ["MMM", "Jan"],
  ["MM", "01"],
  ["HH", "15"],
  ["hh", "03"],
  ["mm", "04"],
  ["ss", "05"],
  ["SSS", "000"],
  ["EEEE", "Monday"],
  ["EEE", "Mon"],
  ["XXX", "Z07:00"],
  ["XX", "Z0700"],
  ["dd", "02"],
  ["a", "PM"],
];

const GO_TOKENS: [string, string][] = [
  ["2006", "year"],
  ["January", "full month"],
  ["Monday", "full weekday"],
  ["Jan", "short month"],
  ["Mon", "short weekday"],
  ["Z07:00", "ISO-8601 zone"],
  ["-07:00", "numeric zone with colon"],
  ["-0700", "numeric zone"],
  [".000", "fractional seconds, fixed"],
  [".999", "fractional seconds, trimmed"],
  ["15", "hour, 00-23"],
  ["03", "hour, 12-hour, zero padded"],
  ["04", "minute"],
  ["05", "second"],
  ["002", "day of year"],
  ["01", "month number"],
  ["02", "day of month"],
  ["_2", "day, space padded"],
  ["PM", "AM/PM"],
  ["pm", "am/pm"],
  ["MST", "zone name"],
  ["06", "year, two digits"],
];

export function timeLayout(input: string): string {
  const raw = input.trim();
  if (!raw) return "Paste a strftime pattern (%Y-%m-%d), a Java pattern (yyyy-MM-dd), an example date, or a Go layout.";
  let layout = raw;
  let how = "Treated as a Go layout.";
  if (raw.includes("%")) {
    layout = raw.replace(/%[A-Za-z%]/g, (tok) => STRFTIME[tok] ?? tok);
    how = "Converted from strftime.";
  } else if (/yyyy|MMM|HH|hh|EEEE|XXX/.test(raw)) {
    layout = replaceTokens(raw, JAVA);
    how = "Converted from a Java date pattern.";
  } else if (/^\w{3},\s+\d{1,2}\s+\w{3}\s+\d{4}\s+\d{2}:\d{2}:\d{2}/.test(raw)) {
    layout = "Mon, 02 Jan 2006 15:04:05 MST";
    how = "Example date matched an RFC 1123 shape.";
  } else if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}/.test(raw)) {
    layout = raw.includes("T") ? "2006-01-02T15:04:05" : "2006-01-02 15:04:05";
    how = "Example date matched a numeric date and time.";
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    layout = "2006-01-02";
    how = "Example date matched a calendar date.";
  }
  const found: string[] = [];
  let rest = layout;
  for (const [tok, meaning] of GO_TOKENS) {
    if (rest.includes(tok)) {
      found.push(`${tok}  ${meaning}`);
      rest = rest.split(tok).join(" ".repeat(tok.length));
    }
  }
  return [`${how}`, `Layout: ${layout}`, "", "Tokens:", found.join("\n") || "(none recognized)"].join("\n");
}

function replaceTokens(input: string, table: [string, string][]) {
  let i = 0;
  let out = "";
  while (i < input.length) {
    const hit = table.find(([tok]) => input.startsWith(tok, i));
    if (hit) {
      out += hit[1];
      i += hit[0].length;
    } else {
      out += input[i];
      i++;
    }
  }
  return out;
}

export function checkRegexp(src: string): string {
  const pattern = src.trim();
  const problems: string[] = [];
  const rules: [RegExp, string][] = [
    [/\\[1-9]/, "backreferences (\\1) are not in RE2"],
    [/\(\?=/, "lookahead (?=) is not in RE2"],
    [/\(\?!/, "negative lookahead (?!) is not in RE2"],
    [/\(\?<=/, "lookbehind is not in RE2"],
    [/\(\?<!/, "negative lookbehind is not in RE2"],
    [/\(\?>/, "atomic groups are not in RE2"],
    [/(\*\+|\+\+|\?\+)/, "possessive quantifiers are not in RE2"],
    [/\(\?\(/, "conditionals are not in RE2"],
    [/\\k</, "named backreferences are not in RE2"],
  ];
  for (const [re, msg] of rules) if (re.test(pattern)) problems.push(msg);
  const call = pattern.includes("`")
    ? `regexp.MustCompile(${JSON.stringify(pattern)})`
    : "regexp.MustCompile(`" + pattern + "`)";
  const notes = [
    problems.length ? "RE2 cannot express:" : "This pattern uses only features RE2 supports.",
    ...problems.map((p) => "- " + p),
    "",
    "Named groups (?P<name>...) and flags such as (?i) are fine.",
    "",
    call,
  ];
  return notes.join("\n");
}

export function explainGoMod(src: string): string {
  const lines = src.split("\n");
  const notes: string[] = [];
  let inRequire = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("//")) continue;
    if (line.startsWith("module ")) notes.push(`module ${line.slice(7)} — the import-path prefix of this module.`);
    else if (line.startsWith("go ")) notes.push(`${line} — minimum language version. It also selects language changes such as loop-variable semantics.`);
    else if (line.startsWith("toolchain ")) notes.push(`${line} — preferred toolchain. The go command downloads it when GOTOOLCHAIN allows.`);
    else if (line === "require (") inRequire = true;
    else if (line === ")" && inRequire) inRequire = false;
    else if (line.startsWith("require ") || inRequire) {
      const indirect = line.includes("// indirect");
      notes.push(`${line} — ${indirect ? "needed by a dependency, not imported directly." : "a module this package or a tool imports."}`);
    } else if (line.startsWith("exclude ")) notes.push(`${line} — never select this version.`);
    else if (line.startsWith("replace ")) notes.push(`${line} — use the right-hand side instead. A local path should not be committed.`);
    else if (line.startsWith("retract ")) notes.push(`${line} — this version of your module should not be used.`);
    else if (line.startsWith("tool ")) notes.push(`${line} — a tool to run with go tool. Recorded since Go 1.24.`);
    else if (line.startsWith("godebug ")) notes.push(`${line} — pins a GODEBUG behavior for this module.`);
    else if (line.startsWith("ignore ")) notes.push(`${line} — files the go command should not consider part of the module.`);
    else notes.push(line);
  }
  return notes.join("\n") || "No directives found. A go.mod starts with a module line and a go line.";
}

type Field = { name: string; type: string; size: number; align: number };

export function structLayout(src: string, bits: 32 | 64): string {
  const word = bits / 8;
  const fields = parseFields(src, word);
  if (fields.length === 0) return "No fields found. Paste a struct or one `name type` pair per line.";
  let offset = 0;
  const maxAlign = Math.max(1, ...fields.map((f) => f.align));
  const rows = fields.map((f) => {
    const aligned = align(offset, f.align);
    const pad = aligned - offset;
    offset = aligned + f.size;
    return `${pad ? `pad ${pad}, ` : ""}offset ${aligned}, size ${f.size}, align ${f.align}  ${f.name} ${f.type}`;
  });
  const end = align(offset, maxAlign);
  if (end > offset) rows.push(`pad ${end - offset} to struct alignment ${maxAlign}`);
  rows.push(`size ${end} bytes on ${bits}-bit`);
  return rows.join("\n");
}

function align(offset: number, a: number) {
  return a === 0 ? offset : Math.ceil(offset / a) * a;
}

function parseFields(src: string, word: number): Field[] {
  const body = /struct\s*\{([\s\S]*)\}/.exec(src)?.[1] ?? src;
  const fields: Field[] = [];
  for (const raw of body.replace(/`[^`]*`/g, "").split(/[\n;]/)) {
    const line = raw.replace(/\/\/.*/, "").trim().replace(/;$/, "");
    if (!line || line === "{" || line === "}") continue;
    const hit = /^(\w+)\s+(.+)$/.exec(line);
    if (!hit) continue;
    const sized = sizeOf(hit[2].trim(), word);
    if (!sized) continue;
    fields.push({ name: hit[1], type: hit[2].trim(), ...sized });
  }
  return fields;
}

function sizeOf(type: string, word: number): { size: number; align: number } | null {
  const t = type.replace(/\s+/g, "");
  if (t === "struct{}") return { size: 0, align: 1 };
  if (t.startsWith("[]") || t.startsWith("...")) return { size: word * 3, align: word };
  if (t.startsWith("map[") || t.startsWith("chan") || t.startsWith("*") || t.startsWith("func(")) return { size: word, align: word };
  if (t === "any" || t === "interface{}" || t.startsWith("interface{")) return { size: word * 2, align: word };
  const array = /^\[(\d+)\](.+)$/.exec(t);
  if (array) {
    const inner = sizeOf(array[2], word);
    if (!inner) return null;
    return { size: Number(array[1]) * inner.size, align: inner.align };
  }
  const wide = word === 8 ? 8 : 4;
  const table: Record<string, { size: number; align: number }> = {
    bool: { size: 1, align: 1 },
    byte: { size: 1, align: 1 },
    int8: { size: 1, align: 1 },
    uint8: { size: 1, align: 1 },
    int16: { size: 2, align: 2 },
    uint16: { size: 2, align: 2 },
    int32: { size: 4, align: 4 },
    uint32: { size: 4, align: 4 },
    rune: { size: 4, align: 4 },
    float32: { size: 4, align: 4 },
    int64: { size: 8, align: wide },
    uint64: { size: 8, align: wide },
    float64: { size: 8, align: wide },
    complex64: { size: 8, align: wide },
    complex128: { size: 16, align: wide },
    int: { size: word, align: word },
    uint: { size: word, align: word },
    uintptr: { size: word, align: word },
    string: { size: word * 2, align: word },
  };
  return table[t] ?? { size: word, align: word };
}

export type BuildOpts = {
  goos: string;
  goarch: string;
  mode: "debug" | "release" | "small";
  cgo: "off" | "on" | "default";
  shell: "bash" | "powershell";
  output: string;
  pkg: string;
  version: string;
  versionVar: string;
  tags: string;
  race: boolean;
  pgo: boolean;
};

export function buildCommand(o: BuildOpts): string {
  const ld: string[] = [];
  if (o.mode === "small") ld.push("-s", "-w");
  if (o.version && o.versionVar) ld.push(`-X ${o.versionVar}=${o.version}`);
  const flags = ["build"];
  if (o.race) flags.push("-race");
  if (o.mode === "debug") flags.push('-gcflags=all="-N -l"');
  if (ld.length) flags.push(`-ldflags="${ld.join(" ")}"`);
  if (o.tags.trim()) flags.push(`-tags=${o.tags.trim()}`);
  if (o.pgo) flags.push("-pgo=auto");
  if (o.output.trim()) flags.push("-o", o.output.trim());
  flags.push(o.pkg.trim() || ".");
  const note = o.race && o.cgo === "off" ? "# -race needs cgo, so CGO_ENABLED is left on\n" : "";
  const cgo = o.race ? "1" : o.cgo === "off" ? "0" : o.cgo === "on" ? "1" : "";
  if (o.shell === "powershell") {
    const env = [`$env:GOOS="${o.goos}"`, `$env:GOARCH="${o.goarch}"`];
    if (cgo) env.push(`$env:CGO_ENABLED="${cgo}"`);
    return note + env.join("; ") + "; go " + flags.join(" ");
  }
  const env = [`GOOS=${o.goos}`, `GOARCH=${o.goarch}`];
  if (cgo) env.push(`CGO_ENABLED=${cgo}`);
  return note + env.join(" ") + " go " + flags.join(" ");
}

export type DockerOpts = {
  binary: string;
  pkg: string;
  port: string;
  goVersion: string;
  image: "distroless" | "scratch" | "alpine";
  cache: boolean;
  cgo: boolean;
};

export function dockerFile(o: DockerOpts): string {
  const bin = o.binary || "app";
  const pkg = o.pkg || "./cmd/app";
  const port = o.port || "8080";
  const build = o.cache
    ? `RUN --mount=type=cache,target=/go/pkg/mod \\\n    --mount=type=cache,target=/root/.cache/go-build \\\n    CGO_ENABLED=${o.cgo ? "1" : "0"} go build -o /out/${bin} ${pkg}`
    : `RUN CGO_ENABLED=${o.cgo ? "1" : "0"} go build -trimpath -ldflags="-s -w" -o /out/${bin} ${pkg}`;
  const runtime =
    o.image === "alpine"
      ? `FROM alpine:3.22\nRUN apk add --no-cache ca-certificates${o.cgo ? " libc6-compat" : ""}\nCOPY --from=build /out/${bin} /${bin}\nUSER nobody\nEXPOSE ${port}\nENTRYPOINT ["/${bin}"]`
      : o.image === "scratch"
        ? `FROM scratch\nCOPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/\nCOPY --from=build /out/${bin} /${bin}\nEXPOSE ${port}\nENTRYPOINT ["/${bin}"]`
        : `FROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=build /out/${bin} /${bin}\nUSER nonroot:nonroot\nEXPOSE ${port}\nENTRYPOINT ["/${bin}"]`;
  const certs = o.image === "scratch" ? "\nRUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*" : "";
  const base = o.cgo || o.image === "scratch" ? `golang:${o.goVersion}-bookworm` : `golang:${o.goVersion}-alpine`;
  return `FROM ${base} AS build\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .${certs}\n${build}\n\n${runtime}\n`;
}

export type TestOpts = {
  kind: "test" | "race" | "cover" | "bench" | "fuzz" | "json";
  packages: string;
  run: string;
  count: string;
  timeout: string;
  verbose: boolean;
  short: boolean;
  shuffle: boolean;
};

export function testCommand(o: TestOpts): string {
  const pkg = o.packages.trim() || "./...";
  if (o.kind === "bench") {
    return `go test -run='^$' -bench=${o.run.trim() || "."} -benchmem${o.count ? ` -count=${o.count}` : ""} ${pkg}`;
  }
  if (o.kind === "fuzz") {
    return `go test -fuzz=${o.run.trim() || "Fuzz"} -fuzztime=${o.timeout.trim() || "30s"} ${pkg}`;
  }
  const flags = ["test"];
  if (o.kind === "race") flags.push("-race");
  if (o.kind === "cover") flags.push("-cover");
  if (o.kind === "json") flags.push("-json");
  if (o.verbose) flags.push("-v");
  if (o.short) flags.push("-short");
  if (o.shuffle) flags.push("-shuffle=on");
  if (o.count.trim()) flags.push(`-count=${o.count.trim()}`);
  if (o.timeout.trim()) flags.push(`-timeout=${o.timeout.trim()}`);
  if (o.run.trim()) flags.push(`-run=${quoteRun(o.run.trim())}`);
  flags.push(pkg);
  return "go " + flags.join(" ");
}

function quoteRun(run: string) {
  return run.includes(" ") || run.includes("/") ? `'${run}'` : run;
}

export type ActionOpts = {
  goVersion: "file" | "stable" | "both";
  linter: "golangci" | "staticcheck" | "vet";
  macos: boolean;
  windows: boolean;
  race: boolean;
  vuln: boolean;
};

export function ghaWorkflow(o: ActionOpts): string {
  const oses = ["ubuntu-latest", ...(o.macos ? ["macos-latest"] : []), ...(o.windows ? ["windows-latest"] : [])];
  const goStep =
    o.goVersion === "stable"
      ? "          go-version: stable"
      : o.goVersion === "both"
        ? "          go-version: ${{ matrix.go }}"
        : "          go-version-file: go.mod";
  const matrix =
    o.goVersion === "both"
      ? `        go: ["1.27.x", "1.26.x"]\n        os: [${oses.map((x) => JSON.stringify(x)).join(", ")}]`
      : `        os: [${oses.map((x) => JSON.stringify(x)).join(", ")}]`;
  const runsOn = "${{ matrix.os }}";
  const lint =
    o.linter === "golangci"
      ? "      - uses: golangci/golangci-lint-action@v6"
      : o.linter === "staticcheck"
        ? "      - run: go run honnef.co/go/tools/cmd/staticcheck@latest ./..."
        : "      - run: go vet ./...";
  const vuln = o.vuln
    ? "      - run: go install golang.org/x/vuln/cmd/govulncheck@latest\n      - run: govulncheck ./..."
    : "";
  return `name: Go
on: [push, pull_request]
jobs:
  test:
    strategy:
      matrix:
${matrix}
    runs-on: ${runsOn}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
${goStep}
${lint}
      - run: go test ${o.race ? "-race " : ""}./...
${vuln}`.replace(/\n+$/, "\n");
}

export type ProfileOpts = {
  tool: "server" | "bench" | "trace" | "delve";
  profile: "profile" | "heap" | "allocs" | "goroutine" | "mutex" | "block" | "goroutineleak";
  addr: string;
  seconds: string;
  pkg: string;
  breakpoint: string;
};

export function profileCommands(o: ProfileOpts): string {
  const addr = o.addr.trim() || "localhost:6060";
  const seconds = o.seconds.trim() || "30";
  const pkg = o.pkg.trim() || "./...";
  if (o.tool === "delve") {
    return [
      "go install github.com/go-delve/delve/cmd/dlv@latest",
      "dlv debug ./cmd/api",
      o.breakpoint.trim() ? `# (dlv) break ${o.breakpoint.trim()}` : "# (dlv) break main.go:1",
      "# (dlv) continue",
      "# (dlv) goroutines",
    ].join("\n");
  }
  if (o.tool === "trace") {
    return [`go test -run='${o.breakpoint.trim() || "."}' -trace=trace.out ${pkg}`, "go tool trace trace.out"].join("\n");
  }
  if (o.tool === "bench") {
    const flag = o.profile === "heap" || o.profile === "allocs" ? "-memprofile=mem.out" : "-cpuprofile=cpu.out";
    const file = flag.includes("mem") ? "mem.out" : "cpu.out";
    return [`go test -run='^$' -bench=. ${flag} ${pkg}`, `go tool pprof -http=:8081 ${file}`].join("\n");
  }
  const path = o.profile === "profile" ? `profile?seconds=${seconds}` : o.profile;
  return [
    'import _ "net/http/pprof"',
    `go tool pprof -http=:8081 "http://${addr}/debug/pprof/${path}"`,
    o.profile === "goroutineleak" ? "# goroutineleak needs Go 1.27" : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function godboltUrl(source: string): string {
  const encoded = encodeURIComponent(source).replace(/%20/g, "+").replace(/'/g, "%27");
  return `https://godbolt.org/#g:!((g:!((g:!((h:codeEditor,i:(fontScale:14,fontUsePx:'0',j:1,lang:go,source:'${encoded}'),l:'5',n:'0',o:'Go+source',t:'0')),k:50,l:'4',n:'0',o:'',s:0,t:'0'),(g:!((h:executor,i:(argsPanelShown:'1',compilationPanelShown:'0',compiler:go126,fontScale:14,fontUsePx:'0',j:1,lang:go,libs:!(),options:'',source:1),l:'5',n:'0',o:'Executor',t:'0')),k:50,l:'4',n:'0',o:'',s:0,t:'0')),l:'2',n:'0',o:'',t:'0')),version:4)`;
}
