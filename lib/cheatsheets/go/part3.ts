import type { CheatSection } from "@/lib/cheatsheets/types";
import { go, sh, text } from "@/lib/cheatsheets/go/snippet";

const itemStruct = [
  "type Item struct {",
  "    SKU      string    `json:\"sku\"`",
  "    Price    float64   `json:\"price\"`",
  "    Tags     []string  `json:\"tags,omitempty\"`",
  "    Internal string    `json:\"-\"`",
  "    Added    time.Time `json:\"added,omitzero\"`",
  "    note     string",
  "}",
  "b, err := json.Marshal(Item{SKU: \"g-1\", Price: 9.5, Internal: \"x\", note: \"y\"})",
  "fmt.Println(string(b), err)",
  "pretty, _ := json.MarshalIndent(map[string]int{\"b\": 2, \"a\": 1}, \"\", \"  \")",
  "fmt.Println(string(pretty))",
].join("\n");

export const goSectionsPart3: CheatSection[] = [
  {
    id: "fmt",
    title: "fmt & slog",
    groups: [
      {
        title: "Printf verbs",
        tables: [
          {
            title: "The verbs you use every day",
            columns: ["Verb", "Prints", "Example"],
            rows: [
              ["%v", "default format", "{ann 31}"],
              ["%+v", "structs with field names", "{Name:ann Age:31}"],
              ["%#v", "Go syntax", "main.User{Name:\"ann\", Age:31}"],
              ["%T", "the type", "main.User"],
              ["%d %b %o %x", "integer in base 10, 2, 8, 16", "42 101010 52 2a"],
              ["%f %.2f %e %g", "float, fixed, exponent, compact", "3.141593 3.14 3.141593e+00 3.14"],
              ["%s %q", "string, quoted string", "gopher \"gopher\""],
              ["%t", "bool", "true"],
              ["%c %U", "rune, Unicode code point", "G U+0047"],
              ["%p", "pointer address", "0xc000012345"],
              ["%w", "wrapped error, fmt.Errorf only", "same text as %v"],
              ["%%", "a literal percent sign", "%"],
            ],
          },
        ],
        snippets: [
          go(
            "See them run",
            "%v works for anything and is the safe default. go vet checks every Printf call for verbs that do not match their arguments. The Printf checker at the top of this page counts verbs the same way.",
            `type User struct {
    Name string
    Age  int
}
u := User{"ann", 31}
fmt.Printf("%v | %+v | %#v | %T\\n", u, u, u, u)
fmt.Printf("%d %b %o %x %X %#x\\n", 42, 42, 42, 255, 255, 255)
fmt.Printf("%s %q %c %U\\n", "go", "go", 'G', 'G')
fmt.Printf("%t %v\\n", true, nil)`,
            { output: "{ann 31} | {Name:ann Age:31} | main.User{Name:\"ann\", Age:31} | main.User\n42 101010 52 ff FF 0xff\ngo \"go\" G U+0047\ntrue <nil>" }
          ),
          go(
            "Width, precision, and alignment",
            "A number after % is the width, after a dot the precision. - aligns left and 0 pads with zeros. * takes the width from an argument, and [n] picks the argument by position, counting from 1.",
            `fmt.Printf("[%8s][%-8s][%08.3f][%+d]\\n", "right", "left", 3.14159, 5)
fmt.Printf("[%*d]\\n", 5, 42)
fmt.Printf("%[2]s %[1]s\\n", "world", "hello")
fmt.Printf("%6.2f%%\\n", 12.3456)`,
            { output: "[   right][left    ][0003.142][+5]\n[   42]\nhello world\n 12.35%" }
          ),
        ],
      },
      {
        title: "Formatting and slog",
        snippets: [
          go(
            "String methods and tabwriter",
            "fmt calls String on any value that has it, including inside slices. text/tabwriter aligns columns on tabs.",
            `type Money int64
func (m Money) String() string { return fmt.Sprintf("$%d.%02d", m/100, m%100) }
fmt.Println(Money(123456), []Money{5, 1999})
w := tabwriter.NewWriter(os.Stdout, 0, 0, 2, ' ', 0)
fmt.Fprintln(w, "NAME\\tQTY\\tPRICE")
fmt.Fprintln(w, "gopher plush\\t2\\t$19.99")
fmt.Fprintln(w, "sticker\\t10\\t$1.50")
w.Flush()`,
            { output: "$1234.56 [$0.05 $19.99]\nNAME          QTY  PRICE\ngopher plush  2    $19.99\nsticker       10   $1.50" }
          ),
          go(
            "Sprint, Sscan, and Appendf",
            "Sprint adds spaces only between operands that are not strings. Sprintln always adds spaces and a newline. Append functions (Go 1.19) write into an existing byte slice without allocating a string first.",
            `s := fmt.Sprint("a", 1, 2, "b")
line := fmt.Sprintln("a", 1)
var name string
var age int
n, err := fmt.Sscan("ann 31", &name, &age)
buf := fmt.Appendf(nil, "id=%d", 7)
fmt.Printf("%q %q %v %v %s %d %s\\n", s, line, n, err, name, age, buf)`,
            { output: "\"a1 2b\" \"a 1\\n\" 2 <nil> ann 31 id=7" }
          ),
          go(
            "Structured logs as JSON",
            "slog (Go 1.21) writes key-value records that a log system can index. With adds fields to every later record. Group nests them. ReplaceAttr here drops the time so the sample is stable.",
            `opts := &slog.HandlerOptions{
    Level: slog.LevelDebug,
    ReplaceAttr: func(groups []string, a slog.Attr) slog.Attr {
        if a.Key == slog.TimeKey {
            return slog.Attr{}
        }
        return a
    },
}
logger := slog.New(slog.NewJSONHandler(os.Stdout, opts))
logger.Info("order placed", "id", 1042, "total", 59.90)
reqLog := logger.With("request_id", "r-77")
reqLog.Warn("slow query", slog.Duration("took", 1500*time.Millisecond))
reqLog.Debug("cache", slog.Group("stats", "hits", 9, "misses", 1))`,
            { since: 1.21, output: "{\"level\":\"INFO\",\"msg\":\"order placed\",\"id\":1042,\"total\":59.9}\n{\"level\":\"WARN\",\"msg\":\"slow query\",\"request_id\":\"r-77\",\"took\":1500000000}\n{\"level\":\"DEBUG\",\"msg\":\"cache\",\"request_id\":\"r-77\",\"stats\":{\"hits\":9,\"misses\":1}}" }
          ),
          go(
            "Text logs, levels, and the default logger",
            "SetDefault also redirects the old log package, so existing log.Printf calls land in the same handler. slog.NewMultiHandler (Go 1.26) sends each record to several handlers, for example text on the console and JSON in a file. Debug is hidden when the handler level is the default Info.",
            `h := slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{
    ReplaceAttr: func(_ []string, a slog.Attr) slog.Attr {
        if a.Key == slog.TimeKey {
            return slog.Attr{}
        }
        return a
    },
})
slog.SetDefault(slog.New(h))
slog.Info("server started", "port", 8080)
slog.Debug("hidden at the default Info level")
log.Printf("the log package now goes through slog too")`,
            { since: 1.21, output: "level=INFO msg=\"server started\" port=8080\nlevel=INFO msg=\"the log package now goes through slog too\"" }
          ),
        ],
      },
    ],
  },
  {
    id: "files",
    title: "Files, OS & Processes",
    groups: [
      {
        title: "Reading and writing files",
        snippets: [
          go(
            "Whole files at once",
            "ReadFile and WriteFile fit files that comfortably fit in memory. 0o644 is the Unix permission: owner reads and writes, everyone else reads. Check a missing file with errors.Is(err, fs.ErrNotExist).",
            `dir, err := os.MkdirTemp("", "demo")
if err != nil { log.Fatal(err) }
defer os.RemoveAll(dir)
path := filepath.Join(dir, "notes.txt")
if err := os.WriteFile(path, []byte("line one\\nline two\\n"), 0o644); err != nil {
    log.Fatal(err)
}
data, err := os.ReadFile(path)
if err != nil { log.Fatal(err) }
fmt.Printf("%d bytes: %q\\n", len(data), data)
_, err = os.ReadFile(filepath.Join(dir, "missing.txt"))
fmt.Println(errors.Is(err, fs.ErrNotExist))`,
            { output: "18 bytes: \"line one\\nline two\\n\"\ntrue" }
          ),
          go(
            "Line by line with bufio.Scanner",
            "Replace the strings.Reader with an *os.File to read a real file. The default maximum token is 64 KiB. For longer lines call sc.Buffer before scanning, or use bufio.Reader.ReadString. Always check sc.Err after the loop.",
            `sc := bufio.NewScanner(strings.NewReader("alpha\\nbeta\\n\\ngamma"))
n := 0
for sc.Scan() {
    n++
    fmt.Printf("%d: %q\\n", n, sc.Text())
}
if err := sc.Err(); err != nil {
    fmt.Println("read error:", err)
}`,
            { output: "1: \"alpha\"\n2: \"beta\"\n3: \"\"\n4: \"gamma\"" }
          ),
          go(
            "Streams: Reader, Writer, and Copy",
            "io.Copy moves data in 32 KiB chunks, so a large file never has to fit in memory. LimitReader, MultiWriter, TeeReader, and Pipe compose streams.",
            `var out bytes.Buffer
src := io.LimitReader(strings.NewReader("stream me, but not all of me"), 9)
n, err := io.Copy(&out, src)
fmt.Println(n, err, out.String())
h := sha256.New()
w := io.MultiWriter(os.Stdout, h)
fmt.Fprint(w, "hash me\\n")
fmt.Printf("%x\\n", h.Sum(nil)[:4])`,
            { output: "9 <nil> stream me\nhash me\n8f6eb3e2" }
          ),
          go(
            "Create, append, and flush",
            "A bufio.Writer batches small writes. Forgetting Flush loses the tail. For a file you wrote, the error from Close can also report data that never reached the disk.",
            `f, err := os.OpenFile("app.log", os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o644)
if err != nil {
    return err
}
defer f.Close()
bw := bufio.NewWriter(f)
fmt.Fprintf(bw, "%s started\\n", time.Now().Format(time.RFC3339))
return bw.Flush()`
          ),
        ],
      },
      {
        title: "Paths, embed, flags, and processes",
        snippets: [
          go(
            "filepath and WalkDir",
            "filepath uses the operating system's separator. Package path is for slash-separated paths such as URLs. WalkDir is faster than the older Walk because it does not Stat every entry.",
            `dir, _ := os.MkdirTemp("", "tree")
defer os.RemoveAll(dir)
for _, p := range []string{"a/x.go", "a/b/y.go", "c.txt"} {
    full := filepath.Join(dir, p)
    os.MkdirAll(filepath.Dir(full), 0o755)
    os.WriteFile(full, nil, 0o644)
}
filepath.WalkDir(dir, func(path string, d fs.DirEntry, err error) error {
    if err == nil && filepath.Ext(path) == ".go" {
        rel, _ := filepath.Rel(dir, path)
        fmt.Println(filepath.ToSlash(rel), filepath.Base(path))
    }
    return err
})`,
            { output: "a/b/y.go y.go\na/x.go x.go" }
          ),
          go(
            "os.Root stops path traversal",
            "os.Root (Go 1.24) confines every operation to one directory, including through symlinks, so a user-supplied name such as ../../etc/passwd cannot escape. Root.WriteFile and the other helpers arrived in Go 1.25.",
            `dir, _ := os.MkdirTemp("", "uploads")
defer os.RemoveAll(dir)
root, err := os.OpenRoot(dir)
if err != nil { log.Fatal(err) }
defer root.Close()
fmt.Println(root.WriteFile("ok.txt", []byte("fine"), 0o644))
_, err = root.Open("../../etc/passwd")
fmt.Println(err)`,
            { since: 1.25, output: "<nil>\nopenat ../../etc/passwd: path escapes from parent", note: "OpenRoot itself is Go 1.24. WriteFile on Root is Go 1.25." }
          ),
          go(
            "Embed files in the binary",
            "//go:embed must sit directly above a package-level variable of type string, []byte, or embed.FS. The blank import of embed is required. The files are compiled in, so one binary carries its templates.",
            `import "embed"

//go:embed templates/*.html static
var assets embed.FS

//go:embed version.txt
var version string

page, _ := assets.ReadFile("templates/index.html")
http.Handle("/static/", http.FileServerFS(assets))
_ = page
_ = version`
          ),
          go(
            "Flags with the flag package",
            "flag.Parse reads os.Args. A FlagSet parses a fixed list, which is how you test parsing. Flags stop at the first argument that is not a flag. -h prints the usage built from the descriptions.",
            `set := flag.NewFlagSet("server", flag.ContinueOnError)
port := set.Int("port", 8080, "port to listen on")
verbose := set.Bool("v", false, "verbose logging")
var name string
set.StringVar(&name, "name", "api", "service name")
err := set.Parse([]string{"-port", "9090", "-v", "input.csv", "extra"})
fmt.Println(err, *port, *verbose, name, set.Args())`,
            { output: "<nil> 9090 true api [input.csv extra]" }
          ),
          go(
            "Environment variables",
            "Getenv returns \"\" for both unset and empty. LookupEnv tells them apart. cmp.Or(os.Getenv(\"PORT\"), \"8080\") is a short default.",
            `os.Setenv("APP_MODE", "prod")
mode := os.Getenv("APP_MODE")
_, set := os.LookupEnv("NOT_SET_ANYWHERE")
port := cmp.Or(os.Getenv("PORT"), "8080")
fmt.Println(mode, set, port, len(os.Args) > 0)`,
            { since: 1.22, output: "prod false 8080 true", note: "Getenv and LookupEnv are old. cmp.Or is Go 1.22." }
          ),
          go(
            "Run a command",
            "exec.Command runs the program directly, not through a shell, so arguments are never split or expanded. That is what prevents shell injection. Pass user input as separate arguments, never inside a sh -c string. CommandContext stops the process when the context ends.",
            `ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
defer cancel()
cmd := exec.CommandContext(ctx, "git", "rev-parse", "--short", "HEAD")
out, err := cmd.Output()
if err != nil {
    var ee *exec.ExitError
    if errors.As(err, &ee) {
        log.Printf("git failed: %s", ee.Stderr)
    }
    return err
}
fmt.Println(strings.TrimSpace(string(out)))`
          ),
          go(
            "Stop cleanly on Ctrl+C",
            "NotifyContext cancels on the first signal. Since Go 1.26, context.Cause reports which signal it was. A second interrupt after stop() ends the process immediately.",
            `ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()
go runServer(ctx)
<-ctx.Done()
log.Println("shutting down:", context.Cause(ctx))`,
            { note: "Cause reporting the signal needs Go 1.26. NotifyContext itself is older." }
          ),
        ],
      },
    ],
  },
  {
    id: "json",
    title: "JSON",
    intro: "Only exported fields are encoded. encoding/json matches names case-insensitively and ignores unknown fields. A nil slice encodes as null. An empty slice encodes as [].",
    groups: [
      {
        title: "Marshal and unmarshal",
        snippets: [
          go(
            "Struct tags control the names",
            "json:\"-\" skips a field. omitempty drops zero numbers, empty strings, and nil or empty slices and maps. omitzero (Go 1.24) also drops zero structs such as time.Time, which omitempty never omits. Map keys come out sorted.",
            itemStruct,
            { output: "{\"sku\":\"g-1\",\"price\":9.5} <nil>\n{\n  \"a\": 1,\n  \"b\": 2\n}", note: "omitzero on Added needs Go 1.24. The rest of the tags are older." }
          ),
          go(
            "Decode into a struct",
            "Pass a pointer, or Unmarshal returns an error. A type mismatch returns an *UnmarshalTypeError that names the field. Unknown fields are ignored unless the decoder disallows them.",
            [
              "type Order struct {",
              "    ID    int      `json:\"id\"`",
              "    Items []string `json:\"items\"`",
              "    Paid  bool     `json:\"paid\"`",
              "}",
              "var o Order",
              "err := json.Unmarshal([]byte(`{\"id\": 7, \"ITEMS\": [\"a\", \"b\"], \"extra\": true}`), &o)",
              "fmt.Printf(\"%+v %v\\n\", o, err)",
              "err = json.Unmarshal([]byte(`{\"id\": \"seven\"}`), &o)",
              "fmt.Println(err)",
            ].join("\n"),
            { output: "{ID:7 Items:[a b] Paid:false} <nil>\njson: cannot unmarshal string into Go struct field Order.id of type int" }
          ),
          go(
            "Unknown shape: map[string]any",
            "Every JSON number becomes float64 inside any, which loses integers above 2^53. UseNumber keeps the digits as a json.Number string. For a known shape, define a struct. The JSON tool at the top of this page writes one.",
            "var v map[string]any\njson.Unmarshal([]byte(`{\"n\": 42, \"list\": [1, \"two\"], \"obj\": {\"ok\": true}}`), &v)\nfmt.Printf(\"%T %v | %T | %v\\n\", v[\"n\"], v[\"n\"], v[\"list\"], v[\"obj\"].(map[string]any)[\"ok\"])\nd := json.NewDecoder(strings.NewReader(`{\"id\": 12345678901234567890}`))\nd.UseNumber()\nvar w map[string]any\nd.Decode(&w)\nfmt.Println(w[\"id\"])",
            { output: "float64 42 | []interface {} | true\n12345678901234567890" }
          ),
          go(
            "nil slices become null",
            "A nil slice encodes as null and an empty one as []. Clients that expect an array should see an initialized slice. encoding/json/v2 encodes both as [].",
            [
              "type Resp struct {",
              "    Items []string `json:\"items\"`",
              "}",
              "var a, b Resp",
              "b.Items = []string{}",
              "x, _ := json.Marshal(a)",
              "y, _ := json.Marshal(b)",
              "fmt.Println(string(x), string(y))",
            ].join("\n"),
            { output: "{\"items\":null} {\"items\":[]}" }
          ),
        ],
      },
      {
        title: "Streaming, custom types, and v2",
        snippets: [
          go(
            "Encoder and Decoder for streams",
            "Decoder reads one value at a time from any io.Reader, such as an HTTP body. Encoder writes each value followed by a newline. DisallowUnknownFields turns a silently ignored field into an error.",
            "in := strings.NewReader(`{\"n\":1} {\"n\":2} {\"n\":3}`)\ndec := json.NewDecoder(in)\ndec.DisallowUnknownFields()\nenc := json.NewEncoder(os.Stdout)\nfor {\n    var m struct{ N int }\n    if err := dec.Decode(&m); err == io.EOF {\n        break\n    } else if err != nil {\n        fmt.Println(err)\n        break\n    }\n    m.N *= 10\n    enc.Encode(m)\n}",
            { output: "{\"N\":10}\n{\"N\":20}\n{\"N\":30}" }
          ),
          go(
            "MarshalJSON and UnmarshalJSON",
            "MarshalJSON on the value and UnmarshalJSON on the pointer is the usual pairing. For plain text, MarshalText and UnmarshalText are simpler and also work as map keys.",
            `type Level int
func (l Level) MarshalJSON() ([]byte, error) {
    return json.Marshal([]string{"low", "high"}[l])
}
func (l *Level) UnmarshalJSON(b []byte) error {
    var s string
    if err := json.Unmarshal(b, &s); err != nil {
        return err
    }
    if strings.EqualFold(s, "high") {
        *l = 1
    }
    return nil
}
b, _ := json.Marshal(map[string]Level{"alert": 1})
var back map[string]Level
err := json.Unmarshal([]byte("{\\"x\\": \\"HIGH\\"}"), &back)
fmt.Println(string(b), back["x"], err)`,
            { output: "{\"alert\":\"high\"} 1 <nil>" }
          ),
          go(
            "encoding/json/v2",
            "encoding/json/v2 is a standard package in Go 1.27. Nil slices and maps encode as [] and {}. Duplicate names and invalid UTF-8 are errors. Names match case-sensitively unless you pass MatchCaseInsensitiveNames. The original encoding/json package now runs on the v2 engine and keeps its old behavior.",
            `import jsonv2 "encoding/json/v2"

type T struct {
    Name string
    Tags []string
}
v2, _ := jsonv2.Marshal(T{Name: "x"})
fmt.Println(string(v2))
var t T
fmt.Println(jsonv2.Unmarshal([]byte("{\\"Name\\":\\"a\\",\\"Name\\":\\"b\\"}"), &t))`,
            { since: 1.27, output: "{\"Name\":\"x\",\"Tags\":[]}\njsontext: duplicate object member name \"Name\"" }
          ),
          go(
            "Tokens with jsontext",
            "jsontext reads and writes JSON as tokens, with a state machine that keeps the sequence valid. It suits very large documents and proxies that rewrite JSON without decoding it into Go values.",
            "dec := jsontext.NewDecoder(strings.NewReader(`{\"a\": [1, 2], \"b\": null}`))\nfor {\n    tok, err := dec.ReadToken()\n    if err != nil {\n        break\n    }\n    fmt.Print(tok.Kind(), \" \")\n}\nfmt.Println()",
            { since: 1.27, output: "{ string [ number number ] string null }", note: "Import encoding/json/jsontext." }
          ),
        ],
      },
    ],
  },
  {
    id: "http",
    title: "net/http",
    intro: "Set headers before WriteHeader, and WriteHeader before the body. The first Write sends 200 if you did not set a status.",
    groups: [
      {
        title: "Server and routing",
        snippets: [
          go(
            "Method and path patterns",
            "Since Go 1.22, ServeMux matches methods and {wildcards}. A wrong method gets 405 with an Allow header. {path...} matches the rest of the path. PathValue reads a wildcard.",
            `mux := http.NewServeMux()
mux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {
    fmt.Fprintf(w, "user %s", r.PathValue("id"))
})
mux.HandleFunc("POST /users", func(w http.ResponseWriter, r *http.Request) {
    w.WriteHeader(http.StatusCreated)
})
mux.HandleFunc("GET /files/{path...}", func(w http.ResponseWriter, r *http.Request) {
    fmt.Fprint(w, "file ", r.PathValue("path"))
})
for _, t := range [][2]string{{"GET", "/users/42"}, {"POST", "/users"}, {"DELETE", "/users/42"}, {"GET", "/files/a/b.txt"}} {
    rec := httptest.NewRecorder()
    mux.ServeHTTP(rec, httptest.NewRequest(t[0], t[1], nil))
    fmt.Println(t[0], t[1], rec.Code, strings.TrimSpace(rec.Body.String()))
}`,
            { since: 1.22, output: "GET /users/42 200 user 42\nPOST /users 201\nDELETE /users/42 405 Method Not Allowed\nGET /files/a/b.txt 200 file a/b.txt" }
          ),
          go(
            "A JSON endpoint",
            "MaxBytesReader caps the body so a client cannot exhaust memory. Decode, then write the status, then the body.",
            [
              "type CreateReq struct {",
              "    Name string `json:\"name\"`",
              "}",
              "func create(w http.ResponseWriter, r *http.Request) {",
              "    var req CreateReq",
              "    r.Body = http.MaxBytesReader(w, r.Body, 1<<20)",
              "    if err := json.NewDecoder(r.Body).Decode(&req); err != nil || req.Name == \"\" {",
              "        http.Error(w, \"name is required\", http.StatusBadRequest)",
              "        return",
              "    }",
              "    w.Header().Set(\"Content-Type\", \"application/json\")",
              "    w.WriteHeader(http.StatusCreated)",
              "    json.NewEncoder(w).Encode(map[string]any{\"id\": 1, \"name\": req.Name})",
              "}",
            ].join("\n"),
            { output: "201 {\"id\":1,\"name\":\"ann\"}\n400 name is required", note: "Call it with httptest. A body of {} takes the 400 path." }
          ),
          go(
            "Middleware wraps a handler",
            "Middleware is a function from Handler to Handler, so logging, auth, recovery, and CORS stack by nesting. Put request-scoped values on r.Context() with r.WithContext.",
            `func requireKey(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        if r.Header.Get("X-API-Key") != "secret" {
            http.Error(w, "forbidden", http.StatusForbidden)
            return
        }
        next.ServeHTTP(w, r)
    })
}`
          ),
          go(
            "Timeouts and graceful shutdown",
            "http.ListenAndServe on its own sets no timeouts, so a slow client can hold a connection forever. Shutdown stops accepting and waits for active requests until the deadline.",
            `srv := &http.Server{
    Addr:              ":8080",
    Handler:           mux,
    ReadHeaderTimeout: 5 * time.Second,
    ReadTimeout:       30 * time.Second,
    WriteTimeout:      30 * time.Second,
    IdleTimeout:       2 * time.Minute,
}
ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()
go func() {
    if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
        log.Fatal(err)
    }
}()
<-ctx.Done()
shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()
srv.Shutdown(shutdownCtx)`,
            { warn: "ListenAndServe and http.Get set no timeout." }
          ),
          go(
            "CSRF protection without tokens",
            "CrossOriginProtection (Go 1.25) rejects cross-origin unsafe requests using the Sec-Fetch-Site and Origin headers that current browsers send.",
            `csrf := http.NewCrossOriginProtection()
csrf.AddTrustedOrigin("https://admin.example.com")
handler := csrf.Handler(mux)
_ = handler`,
            { since: 1.25 }
          ),
        ],
      },
      {
        title: "HTTP client",
        snippets: [
          go(
            "A client with a timeout and a context",
            "http.Get uses a client with no timeout. Always close the body. Check StatusCode yourself: a 404 or 500 is not an error from Do. Reuse one Client so it keeps connections open.",
            `client := &http.Client{Timeout: 10 * time.Second}
req, err := http.NewRequestWithContext(ctx, http.MethodGet, "https://api.example.com/items?page=2", nil)
if err != nil {
    return err
}
req.Header.Set("Accept", "application/json")
resp, err := client.Do(req)
if err != nil {
    return err
}
defer resp.Body.Close()
if resp.StatusCode != http.StatusOK {
    return fmt.Errorf("unexpected status %s", resp.Status)
}
var items []Item
return json.NewDecoder(resp.Body).Decode(&items)`
          ),
          go(
            "Build URLs safely",
            "Never build a query string by concatenation. Encode escapes values and sorts keys. PathEscape and QueryEscape differ on spaces and slashes. URL.Clone and Values.Clone (Go 1.27) copy a shared URL before you change it.",
            `u, _ := url.Parse("https://api.example.com/search")
q := u.Query()
q.Set("q", "go & rust")
q.Set("page", "2")
u.RawQuery = q.Encode()
fmt.Println(u.String())
fmt.Println(url.PathEscape("a b/c"), url.QueryEscape("a b/c"))`,
            { output: "https://api.example.com/search?page=2&q=go+%26+rust\na%20b%2Fc a+b%2Fc" }
          ),
        ],
      },
    ],
  },
  {
    id: "time",
    title: "Time & Dates",
    intro: "Layouts are not strftime. They are the reference time Mon Jan 2 15:04:05 MST 2006 written the way you want the output. The numbers are 1 2 3 4 5 6 in that order. The time-layout tool at the top of this page converts %Y-%m-%d and yyyy-MM-dd.",
    groups: [
      {
        title: "Formatting and parsing",
        tables: [
          {
            title: "Layout tokens",
            columns: ["Token", "Meaning", "Token", "Meaning"],
            rows: [
              ["2006, 06", "year", "15, 03, 3", "hour, 24h or 12h"],
              ["01, 1, Jan, January", "month", "04, 4", "minute"],
              ["02, 2, _2", "day of month", "05, 5", "second"],
              ["002", "day of year", ".000, .999", "fraction, fixed or trimmed"],
              ["Mon, Monday", "weekday", "PM, pm", "AM/PM marker"],
              ["MST", "zone name", "-0700, -07:00, Z07:00", "zone offset"],
            ],
          },
        ],
        snippets: [
          go(
            "Layouts use the reference time",
            "01 is the month, 02 the day, 15 the hour, 04 the minute, 05 the second, 2006 the year. Named constants cover RFC3339, DateOnly, and Kitchen.",
            `t := time.Date(2026, time.September, 29, 14, 5, 9, 0, time.UTC)
fmt.Println(t.Format("2006-01-02 15:04:05"))
fmt.Println(t.Format("Jan 2, 2006 at 3:04pm"))
fmt.Println(t.Format(time.RFC3339), t.Format(time.DateOnly), t.Format(time.Kitchen))
fmt.Println(t.Format("Monday 02/01/06"))`,
            { output: "2026-09-29 14:05:09\nSep 29, 2026 at 2:05pm\n2026-09-29T14:05:09Z 2026-09-29 2:05PM\nTuesday 29/09/26" }
          ),
          go(
            "Parse with a layout",
            "Parse without a zone in the layout returns UTC. ParseInLocation interprets the text in the given zone. Import time/tzdata with a blank import to embed the zone database, about 450 KB, when the target has none, such as a scratch image or Windows.",
            `t, err := time.Parse("2006-01-02 15:04", "2026-09-29 18:30")
fmt.Println(t, err)
_, err = time.Parse(time.DateOnly, "2026-13-01")
fmt.Println(err)
loc, _ := time.LoadLocation("Europe/Bucharest")
local, _ := time.ParseInLocation(time.DateTime, "2026-09-29 18:30:00", loc)
fmt.Println(local.Format(time.RFC3339), local.UTC().Format(time.RFC3339))`,
            { output: "2026-09-29 18:30:00 +0000 UTC <nil>\nparsing time \"2026-13-01\": month out of range\n2026-09-29T18:30:00+03:00 2026-09-29T15:30:00Z" }
          ),
        ],
      },
      {
        title: "Durations, arithmetic, and timers",
        snippets: [
          go(
            "time.Duration is nanoseconds",
            "Multiplying by an untyped constant works directly. An int variable must be converted: time.Duration(n) * time.Second. time.Sleep(5) sleeps 5 nanoseconds.",
            `d := 90*time.Minute + 30*time.Second
fmt.Println(d, d.Hours(), d.Round(time.Hour), d.Truncate(time.Hour))
p, _ := time.ParseDuration("1h15m30.5s")
fmt.Println(p, p.Seconds())
n := 3
fmt.Println(time.Duration(n) * time.Second)`,
            { output: "1h30m30s 1.5083333333333333 2h0m0s 1h0m0s\n1h15m30.5s 4530.5\n3s", warn: "time.Sleep(5) is 5 nanoseconds, not 5 seconds." }
          ),
          go(
            "Add, compare, and difference",
            "AddDate normalizes overflow, so January 31 plus one month is March 2 or March 3 depending on the year. Compare times with Equal, Before, and After, not ==, which also compares the location and the monotonic reading.",
            `start := time.Date(2026, 1, 31, 9, 0, 0, 0, time.UTC)
fmt.Println(start.Add(36 * time.Hour).Format(time.RFC3339))
fmt.Println(start.AddDate(0, 1, 0).Format(time.DateOnly))
end := start.Add(90 * time.Minute)
fmt.Println(end.Sub(start), end.After(start), start.Equal(start.UTC()))
fmt.Println(start.Weekday(), start.YearDay())`,
            { output: "2026-02-01T21:00:00Z\n2026-03-03\n1h30m0s true true\nSaturday 31", note: "2026 is not a leap year, so January 31 plus one month is March 3." }
          ),
          go(
            "Timer, AfterFunc, and Ticker",
            "Since Go 1.23 timer channels are unbuffered, so Stop and Reset do not leave a stale value, and unstopped timers can be collected. Go 1.27 removed the asynctimerchan setting that restored the old buffered behavior.",
            `timer := time.NewTimer(time.Hour)
fmt.Println("stopped before firing:", timer.Stop())
done := make(chan bool)
time.AfterFunc(10*time.Millisecond, func() { done <- true })
fmt.Println("AfterFunc ran:", <-done)`,
            { output: "stopped before firing: true\nAfterFunc ran: true" }
          ),
          go(
            "Wall clock and monotonic clock",
            "time.Now carries a monotonic reading, so Since and Sub measure elapsed time even if the system clock jumps. Round(0) strips it, which you want before comparing with == or storing the time.",
            `start := time.Now()
time.Sleep(20 * time.Millisecond)
fmt.Println(time.Since(start) >= 20*time.Millisecond, strings.Contains(start.String(), "m=+"))
fmt.Println(strings.Contains(start.Round(0).String(), "m=+"))`,
            { output: "true true\nfalse" }
          ),
        ],
      },
    ],
  },
  {
    id: "modules",
    title: "Modules & Workspaces",
    intro: "The go line is the minimum language version and turns on that version's language changes for this module only. Dependencies keep the semantics of their own go line. Commit go.mod and go.sum.",
    groups: [
      {
        title: "go.mod and dependencies",
        snippets: [
          text(
            "A typical go.mod",
            "toolchain names the preferred release. A require marked indirect is pulled in by something you import, not by your own code. The tool directive records a development tool. The go.mod reader at the top of this page explains a file you paste.",
            `module github.com/acme/shop

go 1.27.0

toolchain go1.27.1

require (
    github.com/jackc/pgx/v5 v5.11.0
    golang.org/x/sync v0.23.0
)

require golang.org/x/text v0.42.0 // indirect

tool golang.org/x/tools/cmd/stringer`
          ),
          sh(
            "Add, upgrade, and remove",
            "Go picks the minimum version that satisfies every requirement, so a build does not change just because a new release exists. Run go mod tidy before committing.",
            `go get github.com/jackc/pgx/v5
go get github.com/jackc/pgx/v5@v5.11.0
go get golang.org/x/sync@none
go get -u ./...
go get -u=patch ./...
go mod tidy
go list -m -u all
go mod why -m golang.org/x/text`
          ),
          text(
            "Major versions live in the import path",
            "From v2 on, the module path ends in /vN, so v1 and v2 can be imported together. A v2 tag on a module whose path has no /v2 shows up as +incompatible.",
            `import (
    "github.com/jackc/pgx/v5"
    "gopkg.in/yaml.v3"
)`
          ),
        ],
      },
      {
        title: "Local development",
        snippets: [
          sh(
            "replace and workspaces",
            "A replace that points at a local directory is for your machine. It breaks go install for everyone else. A go.work file does the same thing without editing go.mod, and it usually stays out of version control.",
            `go mod edit -replace github.com/acme/lib=../lib
go mod edit -dropreplace github.com/acme/lib
go work init ./shop ./lib
go work use ./tools
go work sync`,
            { warn: "Do not commit a replace that points at a local directory." }
          ),
          sh(
            "Tool dependencies",
            "Since Go 1.24, go.mod records tools with a tool directive, versioned and checksummed like any dependency. That replaces the old tools.go file full of blank imports.",
            `go get -tool golang.org/x/tools/cmd/stringer@latest
go tool stringer -type=Color
go get -tool honnef.co/go/tools/cmd/staticcheck@latest
go tool staticcheck ./...
go get -u tool`,
            { since: 1.24 }
          ),
          sh(
            "Private modules and proxies",
            "GOPRIVATE skips the public proxy and the checksum database for matching paths, so private code never leaves your network. GOAUTH (Go 1.24) supplies credentials for private module servers. go mod vendor copies dependencies into vendor/.",
            `go env -w GOPRIVATE=github.com/acme/*,gitlab.corp.example.com
go env -w GOPROXY=https://proxy.golang.org,direct
git config --global url."git@github.com:acme/".insteadOf "https://github.com/acme/"
go mod vendor`
          ),
          go(
            "Compare Go versions with go/version",
            "go/version (Go 1.22) compares release strings correctly, including release candidates. Plain string comparison gets go1.9 and go1.10 backwards.",
            `fmt.Println(version.Compare("go1.26.8", "go1.27.1"), version.Compare("go1.27", "go1.27.0"))
fmt.Println(version.Lang("go1.27.1"), version.IsValid("go1.27rc1"), version.IsValid("1.27"))`,
            { since: 1.22, output: "-1 -1\ngo1.27 true false", note: "Import golang.org/x/mod/semver is a different helper. This one is the standard library go/version." }
          ),
        ],
      },
    ],
  },
  {
    id: "testing",
    title: "Testing & Benchmarks",
    intro: "Tests live in *_test.go files, in functions named TestXxx(t *testing.T). Errorf records a failure and continues. Fatalf stops that test.",
    quick: [
      ["All tests", "go test ./..."],
      ["One case", "go test -v -run 'TestAbs/negative' ./mathx"],
      ["Race detector, no cache", "go test -race -count=1 ./..."],
      ["Coverage", "go test -cover ./..."],
      ["Benchmarks", "go test -run='^$' -bench=. -benchmem ./..."],
      ["Fuzz for 30s", "go test -fuzz=FuzzReverse -fuzztime=30s ./strx"],
    ],
    groups: [
      {
        title: "Unit tests",
        snippets: [
          go(
            "A table-driven test",
            "t.Run gives each case a name you can select with -run. The failure prints the file, the line, and the Errorf message.",
            `func TestAbs(t *testing.T) {
    tests := []struct {
        name string
        in   int
        want int
    }{
        {"positive", 3, 3},
        {"negative", -3, 3},
        {"zero", 0, 0},
    }
    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            if got := Abs(tt.in); got != tt.want {
                t.Errorf("Abs(%d) = %d, want %d", tt.in, got, tt.want)
            }
        })
    }
}`,
            { lang: "go" }
          ),
          go(
            "Helpers, cleanup, temp dirs, and the test context",
            "t.Helper makes a failure point at the caller. TempDir is removed after the test. Setenv is restored. t.Context (Go 1.24) is canceled just before Cleanup functions run.",
            `func newStore(t *testing.T) *Store {
    t.Helper()
    dir := t.TempDir()
    t.Setenv("STORE_MODE", "test")
    s, err := Open(t.Context(), filepath.Join(dir, "db"))
    if err != nil {
        t.Fatalf("open store: %v", err)
    }
    t.Cleanup(func() { s.Close() })
    return s
}`,
            { since: 1.24, note: "TempDir, Setenv, Helper, and Cleanup are older. t.Context is Go 1.24." }
          ),
          go(
            "Test HTTP handlers with httptest",
            "NewRecorder calls a handler with no network. httptest.NewServer starts a real server on a loopback port for client code. Go 1.27's NewTestServer runs one in memory so it can be used with synctest.",
            `func TestHealth(t *testing.T) {
    rec := httptest.NewRecorder()
    req := httptest.NewRequest(http.MethodGet, "/health", nil)
    healthHandler(rec, req)
    if rec.Code != http.StatusOK {
        t.Fatalf("status = %d, want 200", rec.Code)
    }
}`
          ),
        ],
      },
      {
        title: "Benchmarks, fuzzing, and examples",
        snippets: [
          go(
            "Benchmarks with b.Loop",
            "Each result line shows the name, GOMAXPROCS, the iteration count, and ns/op. -benchmem adds B/op and allocs/op. b.Loop (Go 1.24) times only the loop, runs setup once, and keeps the compiler from deleting the call. Compare runs with benchstat rather than one number.",
            `func BenchmarkJoin(b *testing.B) {
    parts := []string{"a", "b", "c", "d"}
    for b.Loop() {
        strings.Join(parts, ",")
    }
}`,
            { since: 1.24, note: "go test -run='^$' -bench=Join -benchmem ./..." }
          ),
          go(
            "Fuzz tests",
            "The fuzzer mutates the seed inputs and keeps any input that reaches new code. A failing input is saved under testdata/fuzz and becomes a regular test case from then on. Fuzzing arrived in Go 1.18.",
            `func FuzzReverse(f *testing.F) {
    f.Add("hello")
    f.Fuzz(func(t *testing.T, s string) {
        r := Reverse(Reverse(s))
        if utf8.ValidString(s) && r != s {
            t.Errorf("Reverse twice changed %q to %q", s, r)
        }
    })
}`,
            { note: "go test -fuzz=FuzzReverse -fuzztime=30s ./strx" }
          ),
          go(
            "Examples are tests and documentation",
            "go test runs Example functions and compares what they print with the Output comment. go doc and pkg.go.dev show the example next to the function.",
            `func ExampleAbs() {
    fmt.Println(Abs(-5))
    // Output: 5
}`
          ),
          go(
            "Fake time with testing/synctest",
            "Inside synctest.Test (Go 1.25) time moves only when every goroutine in the bubble is blocked, so an hour of timeouts finishes immediately and without flakes. synctest.Sleep (Go 1.27) sleeps and then waits for the other goroutines to settle.",
            `func TestTimeout(t *testing.T) {
    synctest.Test(t, func(t *testing.T) {
        ctx, cancel := context.WithTimeout(t.Context(), time.Hour)
        defer cancel()
        synctest.Sleep(time.Hour)
        if ctx.Err() == nil {
            t.Fatal("expected the hour-long timeout to fire")
        }
    })
}`,
            { since: 1.27, note: "synctest.Test is Go 1.25, first experimental. synctest.Sleep is Go 1.27." }
          ),
          go(
            "Count allocations without a benchmark",
            "testing.AllocsPerRun reports the average heap allocations per call. A test can fail when that number grows.",
            `parts := []string{"a", "b", "c", "d", "e", "f", "g", "h"}
plus := testing.AllocsPerRun(100, func() {
    s := ""
    for _, p := range parts {
        s += p
    }
    _ = s
})
builder := testing.AllocsPerRun(100, func() {
    var b strings.Builder
    b.Grow(8)
    for _, p := range parts {
        b.WriteString(p)
    }
    _ = b.String()
})
fmt.Println("with +:", plus, "with Builder:", builder)`,
            { output: "with +: 7 with Builder: 1" }
          ),
        ],
      },
    ],
  },
  {
    id: "tools",
    title: "Tools & Profiling",
    groups: [
      {
        title: "Formatting and static checks",
        snippets: [
          sh(
            "The standard toolchain checks",
            "go fix became the home of the modernizers in Go 1.26. It rewrites code to newer idioms that match your go line. Go 1.27 added rewrites for typed atomics, embed literals, slices.Backward, and unsafe functions. -diff previews instead of writing.",
            `gofmt -l -w .
go vet ./...
go fix ./...
go fix -diff ./...`,
            { note: "vet covers printf, copylocks, loopclosure, structtag, and more." }
          ),
          sh(
            "Linters and vulnerability scanning",
            "govulncheck reports a vulnerability only when your code can reach the affected function. staticcheck and golangci-lint are third-party. The GitHub Actions builder at the top of this page wires vet, a linter, tests, and govulncheck into CI.",
            `go install honnef.co/go/tools/cmd/staticcheck@latest
staticcheck ./...
golangci-lint run ./...
go install golang.org/x/vuln/cmd/govulncheck@latest
govulncheck ./...`,
            { tag: "third-party" }
          ),
          go(
            "Inline a deprecated function for callers",
            "With this directive, go fix replaces calls to OldName with its body, so a library can retire an API and update callers.",
            `//go:fix inline
func OldName(s string) string { return NewName(s) }`,
            { since: 1.26 }
          ),
        ],
      },
      {
        title: "Profiling, Delve, and builds",
        snippets: [
          sh(
            "CPU and memory profiles",
            "Import net/http/pprof and serve it on localhost or an internal port, never a public one. The pprof web UI opens on a flame graph since Go 1.26. Go 1.27 adds /debug/pprof/goroutineleak. The profiling builder at the top writes these commands.",
            `import _ "net/http/pprof"
go tool pprof -http=:8081 "http://localhost:6060/debug/pprof/profile?seconds=30"
go tool pprof -http=:8081 http://localhost:6060/debug/pprof/heap
go test -run='^$' -bench=. -cpuprofile=cpu.out ./parser`,
            { warn: "Do not expose /debug/pprof on a public port." }
          ),
          sh(
            "Execution traces and the flight recorder",
            "A trace shows every goroutine, syscall, and GC pause. The flight recorder (Go 1.25) keeps the last few seconds in memory, so you can write a trace right after something rare and slow happens.",
            `fr := trace.NewFlightRecorder(trace.FlightRecorderConfig{MinAge: 5 * time.Second})
fr.Start()
defer fr.Stop()
// on a slow request:
f, _ := os.Create("slow.trace")
fr.WriteTo(f)
f.Close()
go tool trace slow.trace`,
            { since: 1.25 }
          ),
          sh(
            "Debug with Delve",
            "Delve understands goroutines, interfaces, and maps. Build with -gcflags=all=\"-N -l\" when attaching to a binary so variables are not optimized away. The build-for-debugging option in the command builder adds that flag.",
            `go install github.com/go-delve/delve/cmd/dlv@latest
dlv debug ./cmd/api -- -port 8080
# (dlv) break orders.go:42
# (dlv) continue
# (dlv) print order.Total
# (dlv) goroutines`,
            { tag: "third-party" }
          ),
          go(
            "Build constraints and file names",
            "A //go:build line sits before the package clause, with a blank line after it. A file named foo_linux.go or foo_windows_amd64.go is selected the same way. Pass extra tags with go build -tags=prod.",
            `//go:build linux && !cgo

package netx`
          ),
          sh(
            "Cross compile and stamp a version",
            "With cgo off, the toolchain cross-compiles to every target with no extra SDK. go version -m prints the module versions and VCS revision embedded in a Go binary. debug.ReadBuildInfo reads the same data at run time.",
            `GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build -o bin/api ./cmd/api
GOOS=windows GOARCH=amd64 go build -o bin/api.exe ./cmd/api
go build -ldflags="-s -w -X main.version=1.4.0" ./cmd/api
go version -m bin/api
go tool dist list`
          ),
          sh(
            "Profile guided optimization",
            "A CPU profile saved as default.pgo in the main package is used automatically. -pgo=auto has been the default since Go 1.21. The usual gain is a few percent, from inlining and devirtualizing hot paths.",
            `curl -o cmd/api/default.pgo "http://localhost:6060/debug/pprof/profile?seconds=60"
go build ./cmd/api`,
            { since: 1.21 }
          ),
          go(
            "What gofmt does, from code",
            "go/format is the gofmt engine: tabs for indentation, spaces for alignment, one canonical layout. go/ast, go/parser, and go/types are the same packages linters and code generators use.",
            `src := []byte("package main\\nimport \\"fmt\\"\\nfunc main(){fmt.Println( \\"hi\\" )}")
out, err := format.Source(src)
fmt.Println(string(out), err)`,
            { note: "Import go/format. The result is a gofmt-formatted program and a nil error." }
          ),
          go(
            "Evaluate a build constraint",
            "This is how the go command decides whether a file is part of the build. go list -f '{{.GoFiles}}' shows the result for the current target. GOOS=windows go list does it for another one.",
            `expr, err := constraint.Parse("//go:build linux && (amd64 || arm64) && !cgo")
if err != nil { log.Fatal(err) }
for _, tags := range [][]string{{"linux", "arm64"}, {"linux", "amd64", "cgo"}, {"darwin", "arm64"}} {
    has := map[string]bool{}
    for _, t := range tags {
        has[t] = true
    }
    fmt.Println(tags, expr.Eval(func(tag string) bool { return has[tag] }))
}`,
            { output: "[linux arm64] true\n[linux amd64 cgo] false\n[darwin arm64] false", note: "Import go/build/constraint." }
          ),
        ],
      },
    ],
  },
  {
    id: "gotchas",
    title: "Errors & Gotchas",
    intro: "Unused variables and imports are errors, not warnings, and so is mixing numeric types without a conversion. The compiler stops after a limited number of errors, so fix the first ones first.",
    groups: [
      {
        title: "Compiler errors",
        tables: [
          {
            title: "What each message means",
            columns: ["Message", "Usual fix"],
            rows: [
              ["declared and not used: x", "Use it, delete it, or assign to _ while drafting"],
              ["imported and not used", "Delete the import. goimports does it on save"],
              ["missing return", "Return at the end, or panic on a path you believe is impossible"],
              ["mismatched types", "Convert explicitly: float64(n) * ratio"],
              ["cannot use x (type T) as U", "Convert, or implement the missing method"],
              ["undefined: name", "A typo, an unexported name, or a missing import"],
              ["declared and not used, after := in if", "The := made a new variable. Use = to assign"],
              ["assignment mismatch", "Match the number of results the function returns"],
            ],
          },
        ],
        snippets: [
          go(
            "The errors every beginner meets",
            "This program does not compile. The messages name the unused import, the missing return, the mixed types, and the typo.",
            `import (
    "fmt"
    "os"
)
func half(n int) int {
    if n > 0 {
        return n / 2
    }
}
func main() {
    count := 3
    var ratio float64 = 1.5
    fmt.Println(ratio * float64(count))
    fmt.Println(total)
}`,
            { note: "Before the float64 conversion and with total misspelled, the compiler reports: os imported and not used; missing return; mismatched types; undefined: totl." }
          ),
        ],
      },
      {
        title: "Runtime panics",
        snippets: [
          go(
            "Index out of range",
            "s[len(s)] is always out of range. Check i < len(s) first. The panic includes the index and the length.",
            `s := []int{1, 2, 3}
fmt.Println(s[5])`,
            { warn: "panic: runtime error: index out of range [5] with length 3", output: "panic: runtime error: index out of range [5] with length 3" }
          ),
          go(
            "Failed type assertion",
            "Use the two-value form, or a type switch, whenever the dynamic type is not guaranteed.",
            `var v any = "text"
n := v.(int)
fmt.Println(n)`,
            { warn: "panic: interface conversion: interface {} is string, not int", output: "panic: interface conversion: interface {} is string, not int" }
          ),
          go(
            "Close a channel twice",
            "Only the sender closes, exactly once. With several senders, close from the goroutine that waits for all of them, or guard the close with sync.Once.",
            `ch := make(chan int)
close(ch)
close(ch)`,
            { warn: "panic: close of closed channel", output: "panic: close of closed channel" }
          ),
        ],
      },
      {
        title: "Surprises",
        snippets: [
          go(
            "range gives you a copy",
            "The value variable is a copy of the element, so changing it changes nothing. Index the slice, or range over a slice of pointers.",
            `type Item struct{ Qty int }
items := []Item{{1}, {2}}
for _, it := range items {
    it.Qty *= 10
}
fmt.Println(items)
for i := range items {
    items[i].Qty *= 10
}
fmt.Println(items)`,
            { output: "[{1} {2}]\n[{10} {20}]" }
          ),
          go(
            ":= in an inner scope hides err",
            "The inner := declared a new err, so the named result stayed nil and the failure vanished. golangci-lint's shadow analyzer reports this.",
            `func load() (err error) {
    if true {
        _, err := strconv.Atoi("bad")
        _ = err
    }
    return err
}
fmt.Println(load())`,
            { output: "<nil>", warn: "The Atoi error was discarded. Use =, not :=, to assign the outer err." }
          ),
          go(
            "Unexported fields are invisible to encoding/json",
            "encoding/json, encoding/xml, and text/template only see exported fields. Capitalize the field and set the wire name with a tag.",
            [
              "type user struct {",
              "    name  string",
              "    Email string",
              "}",
              "b, _ := json.Marshal(user{name: \"ann\", Email: \"a@example.com\"})",
              "fmt.Println(string(b))",
            ].join("\n"),
            { output: "{\"Email\":\"a@example.com\"}" }
          ),
          go(
            "A defer in a loop waits for the function",
            "Every file stays open until the surrounding function returns, which can hit the open-file limit. Move the body into its own function so each defer runs per iteration. The checker at the top of this page flags a defer inside for.",
            `for _, name := range files {
    if err := processFile(name); err != nil {
        return err
    }
}
func processFile(name string) error {
    f, err := os.Open(name)
    if err != nil {
        return err
    }
    defer f.Close()
    return process(f)
}`,
            { warn: "defer f.Close() directly in the loop holds every file until the outer function returns." }
          ),
        ],
      },
    ],
  },
  {
    id: "releases",
    title: "Go 1.21 to 1.27",
    intro: "A new major release ships every February and August. The two most recent get security fixes. Raising the go line enables that release's language changes for your module only.",
    quick: [
      ["Which Go you are running", "go version"],
      ["Require a release", "go get go@1.27.1"],
      ["Prefer a toolchain", "go get toolchain@go1.27.1"],
      ["Tidy after the bump", "go mod tidy"],
      ["Rewrite to newer idioms", "go fix ./..."],
      ["Re-check", "go vet ./..."],
    ],
    groups: [
      {
        title: "What each release added",
        tables: [
          {
            columns: ["Release", "When", "Highlights"],
            rows: [
              ["Go 1.27", "Aug 2026", "Generic methods, promoted fields in struct literals, encoding/json/v2, strings.CutLast, goroutineleak profile, uuid and crypto/mldsa"],
              ["Go 1.26", "Feb 2026", "new(expr), self-referential constraints, Green Tea GC by default, errors.AsType, go fix modernizers, slog.NewMultiHandler, reflect field iterator"],
              ["Go 1.25", "Aug 2025", "WaitGroup.Go, testing/synctest, container-aware GOMAXPROCS, trace flight recorder, http.CrossOriginProtection, os.Root helpers"],
              ["Go 1.24", "Feb 2025", "Generic type aliases, tool directive, b.Loop, os.Root, weak pointers, runtime.AddCleanup, omitzero, Swiss table maps, t.Context"],
              ["Go 1.23", "Aug 2024", "Range over functions, package iter, iterator helpers, unique package, timer and ticker changes"],
              ["Go 1.22", "Feb 2024", "Per-iteration loop variables, range over integers, ServeMux patterns, math/rand/v2, cmp.Or, go/version"],
              ["Go 1.21", "Aug 2023", "min, max, clear, log/slog, slices, maps, cmp, toolchain management, PGO by default, OnceValue, context causes"],
            ],
          },
          {
            title: "Release cycle",
            columns: ["Fact", "Detail"],
            rows: [
              ["Major releases", "Every six months, in February and August"],
              ["Supported releases", "The two most recent. Go 1.27 and Go 1.26 as of late 2026"],
              ["Minor releases", "Security and bug fixes, for example Go 1.27.4"],
              ["Compatibility", "Go 1 programs keep compiling. Behavior changes sit behind GODEBUG, tied to the go line"],
              ["Next release", "Go 1.28, expected in February 2027"],
            ],
          },
        ],
        snippets: [
          text(
            "GODEBUG keeps old behavior while you migrate",
            "A //go:debug line in the main package, or a godebug block in go.mod, pins specific behaviors. Go 1.27 removed several settings, including asynctimerchan and gotypesalias. The go command reports a go.mod that still sets a removed value.",
            `//go:debug http2client=0

godebug (
    default=go1.26
    tlsmlkem=0
)`
          ),
        ],
      },
    ],
  },
  {
    id: "syntax",
    title: "Syntax Quick Reference",
    intro: "The forms people look up most often. The sections above show each one in a full example.",
    quick: [
      ["Declare and assign", "name := \"gopher\""],
      ["Declare with a type", "var count int64"],
      ["Constant enum", "const ( A = iota; B; C )"],
      ["Function with an error", "func load(id int) (*User, error)"],
      ["Check an error", "if err != nil { return fmt.Errorf(\"load: %w\", err) }"],
      ["Slice literal", "nums := []int{1, 2, 3}"],
      ["Append", "nums = append(nums, 4)"],
      ["Map literal", "ages := map[string]int{\"ann\": 31}"],
      ["Map lookup", "v, ok := ages[\"bob\"]"],
      ["Loop n times", "for i := range n { }"],
      ["Loop over a slice", "for i, v := range nums { }"],
      ["Struct", "type User struct { Name string `json:\"name\"` }"],
      ["Method", "func (u *User) Rename(n string) { u.Name = n }"],
      ["Interface", "type Shape interface { Area() float64 }"],
      ["Generic function", "func Map[T, U any](xs []T, f func(T) U) []U"],
      ["Type switch", "switch v := x.(type) { case string: }"],
      ["Start a goroutine", "go work(ctx)"],
      ["WaitGroup.Go", "wg.Go(func() { work() })"],
      ["Channel", "ch := make(chan int, 10)"],
      ["Select with cancel", "select { case v := <-ch: case <-ctx.Done(): }"],
      ["Clean up", "defer f.Close()"],
      ["Sort a slice", "slices.Sort(nums)"],
      ["Format a date", "t.Format(\"2006-01-02 15:04\")"],
      ["Encode JSON", "b, err := json.Marshal(v)"],
      ["HTTP route", "mux.HandleFunc(\"GET /users/{id}\", h)"],
      ["Run the tests", "go test -race ./..."],
      ["Cross compile", "GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build ./cmd/app"],
    ],
    groups: [
      {
        title: "One-line forms",
        snippets: [
          text(
            "How to read this section",
            "Each row in the table above is the form. Open the matching section for the mistake that usually comes with it: the nil map write, the defer in a loop, the typed nil error, the slice that shares its backing array.",
            `// nil map: make it before writing
m := map[string]int{}

// wrap so errors.Is still works
return fmt.Errorf("load user %d: %w", id, err)

// cap the sub-slice before append
safe := s[i:j:j]`
          ),
        ],
      },
    ],
  },
];
