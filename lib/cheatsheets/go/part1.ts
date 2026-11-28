import type { CheatSection } from "@/lib/cheatsheets/types";
import { go, sh, text } from "@/lib/cheatsheets/go/snippet";

export const goSectionsPart1: CheatSection[] = [
  {
    id: "install",
    title: "Install, Run & Build",
    intro: "Every executable is package main with a func main that takes nothing and returns nothing. The go command caches build results in GOCACHE, so an unchanged package rebuilds almost instantly.",
    quick: [
      ["Run this directory", "go run ."],
      ["Pass args to the program", "go run ./cmd/server -port 8080"],
      ["Compile every package, write no binaries", "go build ./..."],
      ["Name the binary", "go build -o bin/app ./cmd/app"],
      ["Install into GOPATH/bin", "go install ./cmd/app"],
      ["Install a tool", "go install golang.org/x/tools/gopls@latest"],
      ["Static checks", "go vet ./..."],
      ["Format", "go fmt ./..."],
    ],
    groups: [
      {
        title: "Install Go",
        snippets: [
          sh(
            "macOS with Homebrew, or the official tarball on Linux",
            "Remove the old /usr/local/go before unpacking. Extracting a new release on top of an older one leaves stale files that break builds. $HOME/go/bin is where go install puts tools.",
            `brew install go

curl -LO https://go.dev/dl/go1.27.4.linux-amd64.tar.gz
sudo rm -rf /usr/local/go
sudo tar -C /usr/local -xzf go1.27.4.linux-amd64.tar.gz
export PATH=$PATH:/usr/local/go/bin:$HOME/go/bin
go version`,
            { output: "go version go1.27.4 linux/amd64" }
          ),
          sh(
            "Windows with winget",
            "The installer adds Go and %USERPROFILE%\\go\\bin to PATH. Open a new terminal afterwards so the shell sees the change.",
            `winget install GoLang.Go
go version
go env GOPATH`,
            { output: "go version go1.27.4 windows/amd64\nC:\\Users\\you\\go" }
          ),
          sh(
            "No install: the official image",
            "golang:1.27 tracks the latest 1.27 patch. golang:1.27.4 pins the patch. The -alpine tags are smaller.",
            `docker run --rm -v "$PWD":/src -w /src golang:1.27 go run .
docker run --rm -v "$PWD":/src -w /src golang:1.27 go test ./...`
          ),
        ],
      },
      {
        title: "Hello, World",
        snippets: [
          go(
            "A module, a main package, and main",
            "os.Args holds the command line, including the program name at index 0. os.Exit(1) sets the process status. main itself returns nothing.",
            `package main

import "fmt"

func main() {
    fmt.Println("Hello, Gopher")
}`,
            { output: "Hello, Gopher" }
          ),
          sh(
            "The commands around it",
            "go mod init writes go.mod with the module path and the Go version. go run compiles into a temporary directory. go build writes a binary you can copy to any machine with the same OS and CPU. No separate runtime is installed with it.",
            `mkdir hello && cd hello
go mod init example.com/hello
go run .
go build -o hello .
./hello`,
            { output: "go: creating new go.mod: module example.com/hello\nHello, Gopher\nHello, Gopher" }
          ),
        ],
      },
      {
        title: "go env and toolchains",
        snippets: [
          sh(
            "Where the toolchain keeps things",
            "go env -w writes the per-user file shown by go env GOENV, so the setting survives new terminals. An environment variable still wins over that file.",
            `go env GOPATH GOROOT GOMODCACHE GOCACHE
go env GOOS GOARCH CGO_ENABLED
go env -w GOPRIVATE=github.com/acme/*
go env -u GOPRIVATE`
          ),
          sh(
            "The go line picks the toolchain",
            "Since Go 1.21 the go command downloads the toolchain named by go.mod when the one on PATH is older, so a team builds with one release. GOTOOLCHAIN=local refuses that download.",
            `go version
go get go@1.27.1
go get toolchain@go1.27.1
GOTOOLCHAIN=local go build ./...
GOTOOLCHAIN=go1.26.8 go version`,
            { since: 1.21, output: "go version go1.27.1 linux/amd64" }
          ),
          sh(
            "A second Go version side by side",
            "The golang.org/dl wrappers install any release next to the main one. Useful when you still have to prove the oldest supported version builds.",
            `go install golang.org/dl/go1.26.8@latest
go1.26.8 download
go1.26.8 test ./...`
          ),
        ],
      },
    ],
  },
  {
    id: "packages",
    title: "Packages & Imports",
    intro: "One package per directory. The package name is the last element of the import path by convention. An identifier that starts with a capital letter is visible outside the package. Everything else is private to the package, not to the type.",
    groups: [
      {
        title: "Imports",
        snippets: [
          go(
            "Standard library first, then everyone else",
            "goimports groups the standard library, then a blank line, then your module and third-party imports, and sorts each group.",
            `package inventory

import (
    "fmt"
    "strings"

    "example.com/shop/internal/money"
    "github.com/google/go-cmp/cmp"
)`
          ),
          go(
            "Alias, blank, and dot imports",
            "A blank import runs the package's init and is how database drivers and image formats register themselves. A dot import drops the package prefix. Keep it out of ordinary code.",
            `import (
    mrand "math/rand/v2"       // alias

    _ "github.com/lib/pq"      // blank: init only
    _ "embed"                  // required for //go:embed

    . "github.com/onsi/gomega" // tests only
)`
          ),
          go(
            "Capital letter means exported",
            "There is no public or private keyword. currency is invisible to every other package, including code that embeds Amount.",
            `package money

type Amount struct {
    Cents    int64  // exported
    currency string // package money only
}

func New(cents int64) Amount { return Amount{Cents: cents, currency: "USD"} }
func round(x float64) int64  { return int64(x + 0.5) }`
          ),
        ],
      },
      {
        title: "init and layout",
        snippets: [
          go(
            "Package variables, then init, then main",
            "Imported packages initialize first. Then this package's variables, in dependency order, then its init functions in source order. A file may contain several init functions. None of them can be called by name.",
            `var ready = setup()

func setup() bool {
    fmt.Println("1. package variables")
    return true
}

func init() { fmt.Println("2. init, ready =", ready) }

func main() { fmt.Println("3. main") }`,
            { output: "1. package variables\n2. init, ready = true\n3. main" }
          ),
          text(
            "A common application layout",
            "Go does not require this tree. The one rule the go command enforces is internal/: packages under it can only be imported by code rooted at the parent of that internal directory. Start flat and add directories when the code asks for them.",
            `shop/
    go.mod                 module example.com/shop
    cmd/
        api/main.go        package main, one directory per binary
        worker/main.go
    internal/
        orders/orders.go   importable only inside example.com/shop
        money/money.go
    web/static/            files embedded with //go:embed`
          ),
          sh(
            "Doc comments and go doc",
            "A comment directly above a declaration, starting with the name, is its documentation. go doc and pkg.go.dev show it. go doc accepts package@version since Go 1.27.",
            `// Package money handles amounts in integer cents.
// Add returns the sum of a and b.

go doc example.com/shop/internal/money Add
go doc -all strings
go doc golang.org/x/sync/errgroup@v0.23.0 Group`,
            { note: "The @version form needs Go 1.27.", since: 1.27 }
          ),
          go(
            "Built-ins, no import",
            "append, cap, clear, close, complex, copy, delete, imag, len, make, max, min, new, panic, print, println, real, recover. min, max, and clear arrived in Go 1.21. len of a string counts bytes, so héllo is 6.",
            `s := make([]int, 2, 5)
s = append(s, 7)
dst := make([]int, 2)
n := copy(dst, s)
m := map[string]int{"a": 1, "b": 2}
delete(m, "a")
fmt.Println(len(s), cap(s), n, dst, len(m))
fmt.Println(min(3, 1, 2), max(2.5, 1.0), min("pear", "apple"))
c := complex(1, 2)
fmt.Println(real(c), imag(c))
clear(m)
fmt.Println(len(m), len("héllo"))`,
            {
              since: 1.21,
              output: "3 5 2 [0 0] 1\n1 2.5 apple\n1 2\n0 6",
            }
          ),
        ],
      },
    ],
  },
  {
    id: "variables",
    title: "Variables & Constants",
    intro: "A variable is never uninitialized. It starts at the zero value of its type: 0, false, \"\", or nil.",
    groups: [
      {
        title: "Declaring variables",
        snippets: [
          go(
            "var, :=, and several at once",
            ":= declares and assigns, only inside functions, and at least one name on the left must be new. var works at package scope and is how you declare without a value. x, y = y, x swaps without a temporary.",
            `var name string = "gopher"
var count int
age := 14
x, y := 1, 2
x, y = y, x
var (
    host = "localhost"
    port = 8080
)
fmt.Println(name, count, age, x, y, host, port)`,
            { output: "gopher 0 14 2 1 localhost 8080" }
          ),
          go(
            "Zero values",
            "A nil slice or map can be read and ranged over. Writing to a nil map panics. A nil slice encodes and appends just fine.",
            `var i int
var f float64
var b bool
var s string
var p *int
var sl []int
var m map[string]int
var err error
fmt.Printf("%v %v %v %q %v %v %v %v\\n", i, f, b, s, p, sl, m, err)
fmt.Println(sl == nil, m == nil, len(sl), len(m))`,
            { output: "0 0 false \"\" <nil> [] map[] <nil>\ntrue true 0 0" }
          ),
          go(
            "Shadowing with :=",
            ":= inside a block declares a new variable that hides the outer one. The classic bug is err := inside if or for, which leaves the outer err untouched. Use = to assign the existing name.",
            `x := 1
if true {
    x := 2
    x++
    fmt.Println("inner", x)
}
fmt.Println("outer", x)`,
            { output: "inner 3\nouter 1", warn: "err := in an inner block does not update the outer err." }
          ),
          go(
            "The blank identifier",
            "_ discards a value. var _ Interface = (*T)(nil) is a compile-time check that *T implements Interface, with no cost at run time.",
            `_, err := strconv.Atoi("42")
for _, v := range []string{"a", "b"} {
    fmt.Print(v)
}
var _ fmt.Stringer = (*strings.Builder)(nil)
fmt.Println("", err)`,
            { output: "ab <nil>" }
          ),
        ],
      },
      {
        title: "Constants and iota",
        snippets: [
          go(
            "iota numbers a const block",
            "iota starts at 0 in each const block and grows by one per line. A line with no expression repeats the previous expression, which is how bit flags and KB, MB, GB fall out in a few lines.",
            `type Weekday int

const (
    Sunday Weekday = iota
    Monday
    Tuesday
)

const (
    _  = iota
    KB = 1 << (10 * iota)
    MB
    GB
)

type Perm uint8

const (
    Read Perm = 1 << iota
    Write
    Exec
)

fmt.Println(Sunday, Monday, Tuesday)
fmt.Println(KB, MB, GB)
fmt.Printf("%03b %03b %03b %03b\\n", Read, Write, Exec, Read|Exec)`,
            { output: "0 1 2\n1024 1048576 1073741824\n001 010 100 101" }
          ),
          go(
            "Untyped constants have arbitrary precision",
            "A constant is exact at compile time and only has to fit when it is used. An untyped constant takes the type its context wants, which is why time.Second * 2 and 1.5 * math.Pi both compile.",
            `const huge = 1 << 100
const small = huge >> 98
var f float64 = huge
fmt.Println(small, f)
const c = 'A' + 1
fmt.Printf("%c %T\\n", c, c)`,
            { output: "4 1.2676506002282294e+30\nB int32" }
          ),
          go(
            "new(expr) allocates and initializes",
            "Before Go 1.26 an optional pointer field needed a helper or a temporary. new(expr) returns a pointer to a fresh variable holding that value.",
            `type Profile struct {
    Name string
    Age  *int
}

p := Profile{Name: "ann", Age: new(36)}
q := new("hello")
fmt.Println(*p.Age, *q)`,
            { since: 1.26, output: "36 hello" }
          ),
        ],
      },
    ],
  },
  {
    id: "types",
    title: "Types & Conversions",
    intro: "Go never converts numbers implicitly, not even int to int64. A conversion that does not fit, such as uint8(300) written as a constant, is a compile error. A variable that does not fit keeps the low bits.",
    groups: [
      {
        title: "Basic types",
        tables: [
          {
            title: "The built-in types",
            columns: ["Type", "Size", "Notes"],
            rows: [
              ["bool", "1 byte", "true or false"],
              ["int, uint", "8 bytes on 64-bit", "default integer; 4 bytes on 32-bit targets"],
              ["int8 to int64", "1 to 8 bytes", "signed, exact width"],
              ["uint8 to uint64", "1 to 8 bytes", "unsigned, exact width"],
              ["byte", "1 byte", "alias for uint8"],
              ["rune", "4 bytes", "alias for int32, one Unicode code point"],
              ["uintptr", "pointer size", "integer that can hold an address, for unsafe"],
              ["float32, float64", "4, 8 bytes", "IEEE 754; float64 is the default"],
              ["complex64, complex128", "8, 16 bytes", "complex numbers"],
              ["string", "16-byte header", "immutable bytes, usually UTF-8"],
            ],
          },
        ],
        snippets: [
          go(
            "Sizes and limits",
            "math.MaxInt matches int on the target. unsafe.Sizeof shows a string is two words (pointer and length) and a slice is three (pointer, length, capacity).",
            `fmt.Println(math.MaxInt64, math.MinInt64)
fmt.Println(math.MaxUint32, math.MaxInt8)
fmt.Println(math.MaxFloat64, math.SmallestNonzeroFloat64)
fmt.Println(unsafe.Sizeof(int(0)), unsafe.Sizeof(""), unsafe.Sizeof([]int{}))`,
            { output: "9223372036854775807 -9223372036854775808\n4294967295 127\n1.7976931348623157e+308 5e-324\n8 16 24" }
          ),
        ],
      },
      {
        title: "Conversions",
        snippets: [
          go(
            "Conversions are explicit",
            "Converting to a smaller integer keeps the low bits. float to int truncates toward zero.",
            `i := 42
f := float64(i) / 5
u := uint8(i)
back := int(f)
fmt.Println(f, u, back)
big := 300
fmt.Println(uint8(big), int8(big))
neg, pos := -3.9, 3.9
fmt.Println(int(neg), int(pos))`,
            { output: "8.4 42 8\n44 44\n-3 3" }
          ),
          go(
            "Strings and numbers with strconv",
            "Atoi and Itoa are the int shortcuts. ParseInt takes a base and a bit size and reports range errors. string(65) is not \"65\". It is \"A\", the character with that code point.",
            `n, err := strconv.Atoi("123")
fmt.Println(n, err)
_, err = strconv.Atoi("12a")
fmt.Println(err)
x, _ := strconv.ParseInt("ff", 16, 64)
fl, _ := strconv.ParseFloat("3.25", 64)
b, _ := strconv.ParseBool("true")
fmt.Println(x, fl, b)
fmt.Println(strconv.Itoa(99), strconv.FormatInt(255, 2), strconv.Quote("tab\\there"))`,
            { output: "123 <nil>\nstrconv.Atoi: parsing \"12a\": invalid syntax\n255 3.25 true\n99 11111111 \"tab\\there\"" }
          ),
          go(
            "Overflow wraps, division truncates",
            "Integer arithmetic wraps silently at run time. / on integers truncates toward zero and % keeps the sign of the left operand. Compare against math.MaxInt64 first, or use math/big, when you need a check.",
            `var b uint8 = 255
b++
var i int8 = 127
i++
fmt.Println(b, i)
fmt.Println(7/2, -7/2, 7%3, -7%3)
fmt.Println(7.0/2, math.Floor(-3.5), math.Round(2.5))`,
            { output: "0 -128\n3 -3 1 -1\n3.5 -4 3" }
          ),
          go(
            "Integer division by zero panics",
            "A constant divisor of 0 is a compile error. A variable one panics. Floating-point division by zero yields +Inf or NaN.",
            `zero := 0
fmt.Println(10 / zero)`,
            { warn: "panic: runtime error: integer divide by zero", output: "panic: runtime error: integer divide by zero" }
          ),
        ],
      },
      {
        title: "Defined types and aliases",
        snippets: [
          go(
            "A new type, or another name for one",
            "type Celsius float64 is a distinct type with its own methods. Mixing it with Fahrenheit needs a conversion. type Temp = Celsius is an alias: the same type under a second name, used mostly while renaming.",
            `type Celsius float64
type Fahrenheit float64

func (c Celsius) ToF() Fahrenheit { return Fahrenheit(c*9/5 + 32) }

type Temp = Celsius

var t Temp = 21.5
fmt.Println(t.ToF())
fmt.Printf("%T\\n", t)`,
            { output: "70.7\nmain.Celsius" }
          ),
          go(
            "Generic type aliases",
            "Since Go 1.24 an alias can take type parameters, so a package can re-export a generic type without wrapping it.",
            `type Set[T comparable] = map[T]struct{}
type List[T any] = []T`,
            { since: 1.24 }
          ),
        ],
      },
    ],
  },
  {
    id: "control",
    title: "Control Flow",
    intro: "for is the only loop keyword. Parentheses around a condition are not allowed, and braces are always required.",
    groups: [
      {
        title: "if and switch",
        snippets: [
          go(
            "if with a short statement",
            "Names declared in the if header live only in the if and its else branches.",
            `if n, err := strconv.Atoi("42"); err != nil {
    fmt.Println("bad number:", err)
} else if n > 40 {
    fmt.Println("big", n)
} else {
    fmt.Println("small", n)
}`,
            { output: "big 42" }
          ),
          go(
            "switch does not fall through",
            "Each case ends on its own. fallthrough continues into the next case body without testing it. A switch with no value is a cleaner if-else chain.",
            `day := "sat"
switch day {
case "sat", "sun":
    fmt.Println("weekend")
case "fri":
    fmt.Println("almost")
    fallthrough
default:
    fmt.Println("weekday")
}
x := 7
switch {
case x > 5:
    fmt.Println("more than 5")
case x > 0:
    fmt.Println("positive")
}`,
            { output: "weekend\nmore than 5" }
          ),
        ],
      },
      {
        title: "for loops",
        snippets: [
          go(
            "Three forms, one keyword",
            "Three parts is the C loop. One condition is a while loop. No condition loops until break or return.",
            `for i := 0; i < 3; i++ {
    fmt.Print(i, " ")
}
n := 1
for n < 100 {
    n *= 3
}
fmt.Println(n)
for {
    n--
    if n%10 == 0 {
        break
    }
}
fmt.Println(n)`,
            { output: "0 1 2 243\n240" }
          ),
          go(
            "range over ints, slices, maps, and strings",
            "range n counts from 0 to n-1 since Go 1.22. Over a string, range yields a byte index and a rune, so the index jumps after a multi-byte character. Map order is random on purpose.",
            `for i := range 3 {
    fmt.Print(i, " ")
}
fmt.Println()
for i, v := range []string{"a", "b"} {
    fmt.Print(i, "=", v, " ")
}
fmt.Println()
for i, r := range "héllo" {
    fmt.Print(i, ":", string(r), " ")
}
fmt.Println()`,
            { since: 1.22, output: "0 1 2 \n0=a 1=b \n0:h 1:é 3:l 4:l 5:o" }
          ),
          go(
            "Each iteration has its own variable",
            "Since Go 1.22 the loop variable is new every iteration, so a closure or goroutine sees its own value. Before that, every closure saw the final value. The go line in go.mod decides which rule applies.",
            `var prints []func()
for i := range 3 {
    prints = append(prints, func() { fmt.Print(i, " ") })
}
for _, p := range prints {
    p()
}
fmt.Println()`,
            { since: 1.22, output: "0 1 2", note: "A go line below 1.22 keeps the old shared loop variable. All three closures would print 3." }
          ),
          go(
            "Labels, break, and continue",
            "A label names a for, switch, or select. break or continue with that label acts on it. A plain break inside select or switch only leaves that statement, which surprises people inside a for-select loop.",
            `grid := [][]int{{1, 2}, {3, -1}, {5, 6}}
outer:
for r, row := range grid {
    for c, v := range row {
        if v < 0 {
            fmt.Println("negative at", r, c)
            break outer
        }
    }
}
for i := range 5 {
    if i%2 == 0 {
        continue
    }
    fmt.Print(i, " ")
}
fmt.Println()`,
            { output: "negative at 1 1\n1 3" }
          ),
        ],
      },
    ],
  },
  {
    id: "strings",
    title: "Strings, Runes & Bytes",
    intro: "A string is a read-only sequence of bytes, usually UTF-8. len counts bytes, not characters. Indexing yields a byte.",
    groups: [
      {
        title: "String basics",
        snippets: [
          go(
            "Bytes, runes, and raw strings",
            "é is two bytes and each Chinese character is three. A raw string in backticks keeps backslashes and newlines, which suits patterns and paths.",
            "s := \"héllo, 世界\"\nfmt.Println(len(s), utf8.RuneCountInString(s))\nfmt.Println(s[0], string(s[0]), s[1:3])\nraw := `C:\\path\\no\\escapes\ntwo lines`\nfmt.Println(raw)",
            { output: "14 9\n104 h é\nC:\\path\\no\\escapes\ntwo lines" }
          ),
          go(
            "Runes and bytes",
            "[]rune(s) decodes code points and []byte(s) copies the raw bytes. Both allocate. A rune is an int32, so fmt prints a number unless you use %c or string(r).",
            `s := "Go语言"
for i, r := range s {
    fmt.Printf("%d:%c(%U) ", i, r, r)
}
fmt.Println()
rs := []rune(s)
bs := []byte(s)
fmt.Println(len(rs), len(bs), string(rs[2:]))`,
            { output: "0:G(U+0047) 1:o(U+006F) 2:语(U+8BED) 5:言(U+8A00)\n4 8 语言" }
          ),
          go(
            "Reverse by runes, not bytes",
            "Reversing the bytes splits multi-byte characters. A combining mark, an accent stored as its own code point, still lands on the wrong letter. golang.org/x/text handles grapheme clusters.",
            `func reverse(s string) string {
    r := []rune(s)
    for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
        r[i], r[j] = r[j], r[i]
    }
    return string(r)
}

fmt.Println(reverse("Hello, 世界"))`,
            { output: "界世 ,olleH" }
          ),
        ],
      },
      {
        title: "The strings package",
        snippets: [
          go(
            "Search and test",
            "Contains, HasPrefix, HasSuffix, Index, LastIndex, Count, EqualFold, ContainsAny.",
            `s := "Go is expressive, concise, clean"
fmt.Println(strings.Contains(s, "concise"), strings.HasPrefix(s, "Go"), strings.HasSuffix(s, "!"))
fmt.Println(strings.Index(s, "is"), strings.LastIndex(s, "c"), strings.Count(s, "c"))
fmt.Println(strings.EqualFold("Gopher", "GOPHER"), strings.ContainsAny(s, "xyz"))`,
            { output: "true true false\n3 27 3\ntrue true" }
          ),
          go(
            "Split, join, trim, and replace",
            "Split keeps empty fields. Fields splits on any run of white space and drops empties. Trim removes a set of characters from both ends. TrimPrefix removes one exact prefix. strings.Title is deprecated; use golang.org/x/text/cases.",
            `fmt.Printf("%q\\n", strings.Split("a,b,,c", ","))
fmt.Printf("%q\\n", strings.Fields("  a  b \\t c\\n"))
fmt.Println(strings.Join([]string{"x", "y", "z"}, "-"))
fmt.Printf("%q\\n", strings.TrimSpace("  padded \\n"))
fmt.Println(strings.Trim("xxhixx", "x"), strings.TrimPrefix("v1.2", "v"), strings.TrimSuffix("a.go", ".go"))
fmt.Println(strings.ReplaceAll("a-b-c", "-", "+"), strings.Replace("a-b-c", "-", "+", 1))
fmt.Println(strings.ToUpper("go"), strings.Repeat("ab", 3), strings.ToLower("MiXeD"))`,
            { output: "[\"a\" \"b\" \"\" \"c\"]\n[\"a\" \"b\" \"c\"]\nx-y-z\n\"padded\"\nhi 1.2 a\na+b+c a+b-c\nGO ababab mixed" }
          ),
          go(
            "Cut, CutPrefix, and CutLast",
            "Cut (Go 1.18) replaces most Index-plus-slice code. CutPrefix and CutSuffix arrived in Go 1.20. CutLast, which splits on the last separator, arrived in Go 1.27.",
            `key, val, ok := strings.Cut("name=gopher=blue", "=")
fmt.Println(key, val, ok)
rest, found := strings.CutPrefix("Bearer abc123", "Bearer ")
fmt.Println(rest, found)
dir, file, _ := strings.CutLast("src/app/main.go", "/")
fmt.Println(dir, file)`,
            { since: 1.27, output: "name gopher=blue true\nabc123 true\nsrc/app main.go", note: "Cut and CutPrefix work on older releases. Only CutLast needs 1.27." }
          ),
          go(
            "Lines and fields without a slice",
            "Lines keeps the trailing newline of each line. SplitSeq, FieldsSeq, and Lines return iterators, so a loop over a large string does not allocate a slice first.",
            `text := "alpha\\nbeta\\ngamma"
for line := range strings.Lines(text) {
    fmt.Printf("%q ", line)
}
fmt.Println()
for part := range strings.SplitSeq("a,b,c", ",") {
    fmt.Print(part, " ")
}
fmt.Println()`,
            { since: 1.24, output: "\"alpha\\n\" \"beta\\n\" \"gamma\"\na b c" }
          ),
        ],
      },
      {
        title: "Building strings",
        snippets: [
          go(
            "strings.Builder instead of += in a loop",
            "s += x in a loop copies the whole string each time, which is quadratic. Builder grows one buffer. Call Grow first when you know the size. For a handful of pieces, + or fmt.Sprintf is fine.",
            `var b strings.Builder
for i := range 3 {
    fmt.Fprintf(&b, "item%d;", i)
}
b.WriteString("done")
fmt.Println(b.String(), b.Len())`,
            { output: "item0;item1;item2;done 22" }
          ),
          go(
            "bytes: the same API for []byte",
            "Package bytes mirrors strings for byte slices, which avoids converting back and forth when data comes from a file or the network. bytes.Buffer is a growable buffer that implements io.Reader and io.Writer.",
            `data := []byte("  Hello, Bytes  ")
data = bytes.TrimSpace(data)
fmt.Println(string(bytes.ToUpper(data)), bytes.Contains(data, []byte("Byte")))
var buf bytes.Buffer
buf.WriteString("line 1\\n")
buf.WriteByte('x')
fmt.Printf("%q\\n", buf.String())`,
            { output: "HELLO, BYTES true\n\"line 1\\nx\"" }
          ),
          go(
            "Character classes with unicode",
            "Go 1.27 updated package unicode to Unicode 17, so newly added letters and emoji classify correctly.",
            `for _, r := range "Go 1.27!" {
    switch {
    case unicode.IsUpper(r):
        fmt.Print("U")
    case unicode.IsLetter(r):
        fmt.Print("l")
    case unicode.IsDigit(r):
        fmt.Print("d")
    case unicode.IsSpace(r):
        fmt.Print("_")
    default:
        fmt.Print(".")
    }
}
fmt.Println()`,
            { output: "Ul_d.dd.", note: "The classification API is old. Unicode 17 data is the Go 1.27 update." }
          ),
        ],
      },
    ],
  },
];
