import type { CheatSection } from "@/lib/cheatsheets/types";
import { go, sh, text } from "@/lib/cheatsheets/go/snippet";

export const goCoreSections: CheatSection[] = [
  {
    id: "cli",
    title: "CLI & Modules",
    quick: [
      ["Init module", "go mod init example.com/app"],
      ["Sync dependencies", "go mod tidy"],
      ["Run package", "go run ."],
      ["Build all", "go build ./..."],
      ["Run tests + race detector", "go test -race ./..."],
      ["Static checks", "go vet ./..."],
      ["Format code", "gofmt -w ."],
    ],
    groups: [
      {
        title: "Project structure & exports",
        snippets: [
          text(
            "Standard layout & internal/",
            "Packages under internal/ can only be imported within the parent module tree. Capitalized identifiers are exported; lowercase are package-private.",
            `app/
  go.mod
  cmd/api/main.go        // entrypoint (package main)
  internal/store/        // private to this module
  pkg/                   // optional public packages`
          ),
          sh(
            "Modules & dependencies",
            "Commit go.mod and go.sum. Major version v2+ must appear in the module import path.",
            `go get github.com/pkg/errors@latest
go get example.com/mod/v2@v2.1.0
go mod tidy`
          ),
        ],
      },
    ],
  },
  {
    id: "basics",
    title: "Variables, Types & Control Flow",
    groups: [
      {
        title: "Declarations & zero values",
        snippets: [
          go(
            "var, :=, and zero values",
            "Uninitialized variables start at zero values: 0, false, \"\", or nil. := declares inside functions only; watch for shadowing err in inner blocks.",
            `var count int           // 0
var ready bool          // false
name := "gopher"        // string
const (
    StatusNew = iota    // 0
    StatusOpen          // 1
    StatusDone          // 2
)`
          ),
          go(
            "Explicit conversions",
            "Go never converts numeric types implicitly.",
            `n := 42
f := float64(n)
s := strconv.Itoa(n)        // "42" (never string(n), which makes a rune)
v, err := strconv.Atoi("42")`
          ),
        ],
      },
      {
        title: "Conditionals & loops",
        snippets: [
          go(
            "if short statement & switch",
            "switch breaks automatically after each case; use fallthrough only when intended.",
            `if err := run(); err != nil {
    return err
}

switch {
case n < 0:
    return "negative"
case n == 0:
    return "zero"
default:
    return "positive"
}`
          ),
          go(
            "for & range",
            "for is Go's only loop keyword. Since Go 1.22, loop variables are per-iteration.",
            `for i := range 3 {          // 0, 1, 2 (Go 1.22+)
    fmt.Println(i)
}
for i, v := range items {   // index, copy of value
    fmt.Println(i, v)
}
for cond() {                // while loop
    step()
}`
          ),
        ],
      },
    ],
  },
  {
    id: "strings",
    title: "Strings & Runes",
    groups: [
      {
        title: "UTF-8 & building",
        snippets: [
          go(
            "Bytes vs runes",
            "len(s) counts bytes; range over a string decodes UTF-8 runes.",
            `s := "héllo"
fmt.Println(len(s), utf8.RuneCountInString(s)) // 6 5
for i, r := range s {
    fmt.Printf("%d:%c ", i, r)
}`
          ),
          go(
            "strings essentials & Builder",
            "Use strings.Builder in loops instead of += to avoid quadratic allocations.",
            `parts := strings.Split("a,b,c", ",")
joined := strings.Join(parts, "-")
before, after, ok := strings.Cut("k=v", "=") // "k", "v", true

var b strings.Builder
for _, p := range parts {
    b.WriteString(p)
}
res := b.String()`
          ),
        ],
      },
    ],
  },
  {
    id: "slices",
    title: "Slices",
    groups: [
      {
        title: "Headers, append & aliasing",
        snippets: [
          go(
            "Preallocate & append",
            "A slice is a (ptr, len, cap) header. Always assign the result of append back.",
            `s := make([]int, 0, 8) // len 0, cap 8
s = append(s, 1, 2)
s = append(s, []int{3, 4}...)
copy(dst, src)         // copies min(len(dst), len(src))`
          ),
          go(
            "Sub-slice aliasing & cloning",
            "s[a:b] shares the backing array up to cap(s). Cap capacity with s[a:b:b] or copy with slices.Clone.",
            `nums := []int{0, 1, 2, 3, 4}
safe := nums[1:3:3]          // len 2, cap 2 — next append allocates
clone := slices.Clone(nums)  // independent copy`,
            { warn: "Appending to s[a:b] without capping capacity can overwrite the caller's elements." }
          ),
          go(
            "slices package (Go 1.21+)",
            "Prefer the standard slices package over sort.Slice.",
            `slices.Sort(xs)
idx, found := slices.BinarySearch(xs, 5)
ok := slices.Contains(xs, 5)
xs = slices.DeleteFunc(xs, func(n int) bool { return n%2 == 0 })
slices.SortStableFunc(users, func(a, b User) int {
    return cmp.Or(cmp.Compare(b.Age, a.Age), cmp.Compare(a.Name, b.Name))
})`
          ),
        ],
      },
    ],
  },
  {
    id: "maps",
    title: "Maps",
    groups: [
      {
        title: "Lookup, pitfalls & patterns",
        snippets: [
          go(
            "CRUD & comma-ok",
            "Missing keys return the zero value. Use comma-ok to distinguish missing from zero.",
            `ages := map[string]int{"ann": 31}
ages["bob"] = 25
v, ok := ages["zoe"] // 0, false
delete(ages, "bob")  // no-op if missing`
          ),
          go(
            "Nil map panic & concurrent writes",
            "Reading a nil map returns zero; writing panics. Concurrent map read+write kills the process (cannot be recovered).",
            `var m map[string]int
_ = m["x"]   // safe: returns 0
m["x"] = 1   // panic: assignment to entry in nil map`,
            { warn: "Always initialize with make(...) or a literal, and guard shared maps with sync.Mutex." }
          ),
          go(
            "Counting, sets & sorted iteration",
            "Map range order is randomized. Sort keys explicitly when order matters.",
            `counts := map[string]int{}
counts[word]++

seen := map[string]struct{}{}
seen[key] = struct{}{}

for _, k := range slices.Sorted(maps.Keys(counts)) {
    fmt.Println(k, counts[k])
}`
          ),
        ],
      },
    ],
  },
];
