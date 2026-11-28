import type { CheatSection } from "@/lib/cheatsheets/types";
import { go, sh } from "@/lib/cheatsheets/go/snippet";

export const goSectionsPart2b: CheatSection[] = [
  {
    id: "methods",
    title: "Methods & Interfaces",
    intro: "A type implements an interface by having the methods. There is no implements keyword. Define small interfaces where they are used, and return concrete types from constructors.",
    groups: [
      {
        title: "Methods",
        snippets: [
          go(
            "Value and pointer receivers",
            "A pointer receiver can modify the value and avoids copying a large struct. r.Scale works on an addressable value because Go takes &r for you. If any method needs a pointer, make them all pointer receivers.",
            `type Rect struct{ W, H float64 }
func (r Rect) Area() float64 { return r.W * r.H }
func (r *Rect) Scale(f float64) { r.W *= f; r.H *= f }
r := Rect{2, 3}
r.Scale(2)
fmt.Println(r, r.Area())`,
            { output: "{4 6} 24" }
          ),
          go(
            "Methods on any defined type",
            "Methods can be declared on any type you define in the same package: slices, maps, functions, numbers. A String method is what fmt calls.",
            `type Tags []string
func (t Tags) String() string { return "#" + strings.Join(t, " #") }
func (t Tags) Has(s string) bool {
    for _, x := range t {
        if x == s {
            return true
        }
    }
    return false
}
t := Tags{"go", "cli"}
fmt.Println(t, t.Has("go"))`,
            { output: "#go #cli true", note: "Do not call fmt.Sprint on the receiver inside its own String method with %v. It recurses forever." }
          ),
        ],
      },
      {
        title: "Interfaces",
        snippets: [
          go(
            "Implemented implicitly",
            "A type satisfies an interface by having the methods. The interface usually lives next to the function that accepts it, not next to the concrete type.",
            `type Shape interface{ Area() float64 }
type Circle struct{ R float64 }
type Square struct{ S float64 }
func (c Circle) Area() float64 { return math.Pi * c.R * c.R }
func (s Square) Area() float64 { return s.S * s.S }
func total(shapes ...Shape) (sum float64) {
    for _, s := range shapes {
        sum += s.Area()
    }
    return
}
fmt.Printf("%.2f\\n", total(Circle{1}, Square{2}))`,
            { output: "7.14" }
          ),
          go(
            "Type assertions and type switches",
            "v.(T) without the comma-ok form panics when the dynamic type is not T. In a type switch with several types in one case, the name keeps the interface type.",
            `func describe(v any) string {
    switch x := v.(type) {
    case nil:
        return "nil"
    case int, int64:
        return fmt.Sprintf("integer %v", x)
    case string:
        return "string of " + strconv.Itoa(len(x)) + " bytes"
    case fmt.Stringer:
        return "stringer " + x.String()
    default:
        return fmt.Sprintf("other %T", x)
    }
}
fmt.Println(describe(42), "|", describe("hi"), "|", describe(time.Second), "|", describe(2.5))
var v any = "text"
s, ok := v.(string)
_, ok2 := v.(int)
fmt.Println(s, ok, ok2)`,
            { output: "integer 42 | string of 2 bytes | stringer 1s | other float64\ntext true false" }
          ),
          go(
            "An interface holding a nil pointer is not nil",
            "An interface is nil only when both its type and its value are nil. Returning a nil *MyErr as error gives a non-nil interface, so err != nil is true. Return a literal nil on the success path.",
            `type MyErr struct{}
func (*MyErr) Error() string { return "my error" }
func find(fail bool) error {
    var e *MyErr
    if fail {
        e = &MyErr{}
    }
    return e
}
err := find(false)
fmt.Println(err == nil, err)`,
            { output: "false my error", warn: "Return nil, not a nil pointer of a concrete error type." }
          ),
          go(
            "Pointer methods and method sets",
            "The method set of T is the value receivers. The method set of *T is both. A value does not satisfy an interface whose method has a pointer receiver. Pass a pointer, or use a value receiver when the method does not modify the value.",
            `type Speaker interface{ Speak() string }
type Dog struct{}
func (d *Dog) Speak() string { return "woof" }
var s Speaker = &Dog{}
fmt.Println(s.Speak())`,
            { output: "woof", note: "var s Speaker = Dog{} does not compile: Dog does not implement Speaker (Speak has a pointer receiver)." }
          ),
          go(
            "Composing interfaces",
            "io.Reader and io.Writer, one method each, are the most reused interfaces in Go. Files, connections, gzip streams, hashes, and HTTP bodies all fit them, so one function works with all of them.",
            `type Reader interface{ Read(p []byte) (int, error) }
type Writer interface{ Write(p []byte) (int, error) }
type ReadWriter interface {
    Reader
    Writer
}
var _ io.ReadWriter = (*bytes.Buffer)(nil)`
          ),
        ],
      },
    ],
  },
  {
    id: "generics",
    title: "Generics",
    intro: "Type arguments are usually inferred from the arguments. any accepts every type, comparable those usable with ==, and cmp.Ordered those usable with < and >.",
    groups: [
      {
        title: "Generic functions",
        since: 1.18,
        snippets: [
          go(
            "Type parameters and constraints",
            "max and min became built-ins in Go 1.21. A constraint is an interface used as a type parameter bound.",
            `func Map[T, U any](xs []T, f func(T) U) []U {
    out := make([]U, 0, len(xs))
    for _, x := range xs {
        out = append(out, f(x))
    }
    return out
}
func MaxOf[T cmp.Ordered](xs ...T) T {
    m := xs[0]
    for _, x := range xs[1:] {
        m = max(m, x)
    }
    return m
}
lens := Map([]string{"go", "rust", "c"}, func(s string) int { return len(s) })
fmt.Println(lens, MaxOf(3, 9, 4), MaxOf("pear", "apple"))`,
            { output: "[2 4 1] 9 pear", note: "The function form is Go 1.18. The built-in max used here is Go 1.21." }
          ),
          go(
            "Unions and ~",
            "~int64 means any type whose underlying type is int64, so a defined type such as Cents qualifies. An interface with a type union can only be used as a constraint, not as an ordinary variable type.",
            `type Number interface {
    ~int | ~int64 | ~float64
}
func Sum[T Number](xs []T) T {
    var total T
    for _, x := range xs {
        total += x
    }
    return total
}
type Cents int64
fmt.Println(Sum([]int{1, 2, 3}), Sum([]float64{0.5, 0.25}), Sum([]Cents{199, 1}))`,
            { output: "6 0.75 200" }
          ),
        ],
      },
      {
        title: "Generic types",
        snippets: [
          go(
            "A generic stack",
            "var zero T is the zero value of a type parameter. Methods of a generic type repeat the type parameters on the receiver: func (s *Stack[T]).",
            `type Stack[T any] struct{ items []T }
func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }
func (s *Stack[T]) Pop() (T, bool) {
    var zero T
    if len(s.items) == 0 {
        return zero, false
    }
    last := len(s.items) - 1
    v := s.items[last]
    s.items = s.items[:last]
    return v, true
}
var s Stack[string]
s.Push("a")
s.Push("b")
v, ok := s.Pop()
fmt.Println(v, ok, len(s.items))`,
            { output: "b true 1" }
          ),
          go(
            "Generic methods",
            "Since Go 1.27 a method can declare its own type parameters. Interfaces still cannot list generic methods, so a generic method never satisfies an interface method. math/rand/v2 uses this for Rand.N.",
            `type List struct{ items []int }
func (l List) Map[U any](f func(int) U) []U {
    out := make([]U, len(l.items))
    for i, v := range l.items {
        out[i] = f(v)
    }
    return out
}
l := List{items: []int{1, 2, 3}}
fmt.Println(l.Map(strconv.Itoa))
fmt.Println(l.Map(func(v int) bool { return v%2 == 1 }))`,
            { since: 1.27, output: "[1 2 3]\n[true false true]" }
          ),
          go(
            "Constraints that mention themselves",
            "Go 1.26 lets a generic type mention itself in its own type parameter list, the pattern other languages call F-bounded polymorphism.",
            `type Adder[A Adder[A]] interface{ Add(A) A }
type Money int
func (m Money) Add(o Money) Money { return m + o }
func Total[A Adder[A]](xs ...A) A {
    var t A
    for _, x := range xs {
        t = t.Add(x)
    }
    return t
}
fmt.Println(Total(Money(5), Money(7)))`,
            { since: 1.26, output: "12" }
          ),
          go(
            "Inference when converting a generic function",
            "Assigning a generic function to a typed variable already inferred the type parameter. Go 1.27 extends that inference to conversions and every other place where the target function type is known.",
            `func Double[T int | float64](x T) T { return x * 2 }
var f func(float64) float64 = Double
g := (func(int) int)(Double)
fmt.Println(f(1.5), g(21))`,
            { since: 1.27, output: "3 42", note: "The assignment to f works on earlier releases. The conversion needs Go 1.27." }
          ),
        ],
        tables: [
          {
            title: "When to use generics",
            columns: ["Use generics for", "Prefer something else when"],
            rows: [
              ["Containers: sets, stacks, caches, trees", "Behavior differs per type: use an interface"],
              ["Functions over slices, maps, and channels of any element", "There is only one element type today: write a plain function"],
              ["Removing copies of the same algorithm for int, float64, and string", "Code generation is rarely needed since Go 1.18"],
              ["Type-safe wrappers around any-based APIs", "The type is only known at run time: use reflection"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "errors",
    title: "Errors, panic & recover",
    intro: "Add context once per layer: what was being attempted, and with which input. panic is for bugs and impossible states, not for a missing file or bad input.",
    groups: [
      {
        title: "Creating and checking errors",
        snippets: [
          go(
            "Wrap with %w, check with errors.Is",
            "%w keeps the original error inside the new one, so errors.Is finds it however deep the wrapping goes. == only matches the outermost value.",
            `var ErrNotFound = errors.New("not found")
func loadUser(id int) error {
    return fmt.Errorf("load user %d: %w", id, ErrNotFound)
}
err := loadUser(7)
fmt.Println(err)
fmt.Println(errors.Is(err, ErrNotFound), err == ErrNotFound)
_, err = os.ReadFile("/no/such/file")
fmt.Println(errors.Is(err, fs.ErrNotExist))`,
            { output: "load user 7: not found\ntrue false\ntrue", warn: "Wrapping with %v instead of %w hides the original from errors.Is." }
          ),
          go(
            "Custom error types and errors.AsType",
            "errors.AsType (Go 1.26) is the generic form of errors.As: no pointer variable to declare, and no way to pass the wrong kind of target. errors.As remains for older toolchains.",
            `type ValidationError struct{ Field string }
func (e *ValidationError) Error() string { return "invalid " + e.Field }
err := fmt.Errorf("save: %w", &ValidationError{Field: "email"})
if ve, ok := errors.AsType[*ValidationError](err); ok {
    fmt.Println("field:", ve.Field)
}
var ve *ValidationError
fmt.Println(errors.As(err, &ve), ve.Field)`,
            { since: 1.26, output: "field: email\ntrue email" }
          ),
          go(
            "Several errors at once",
            "errors.Join (Go 1.20) drops nil errors and prints one per line. fmt.Errorf with several %w verbs wraps them all. errors.Is and errors.As search every branch.",
            `err := errors.Join(errors.New("name is empty"), nil, errors.New("age is negative"))
fmt.Println(err)
multi := fmt.Errorf("validate: %w; also %w", io.EOF, os.ErrClosed)
fmt.Println(errors.Is(multi, io.EOF), errors.Is(multi, os.ErrClosed))`,
            { output: "name is empty\nage is negative\ntrue true" }
          ),
        ],
      },
      {
        title: "panic and recover",
        snippets: [
          go(
            "Turn a panic into an error",
            "recover only works inside a deferred function, and only stops a panic in the same goroutine.",
            `func safeDiv(a, b int) (q int, err error) {
    defer func() {
        if r := recover(); r != nil {
            err = fmt.Errorf("recovered: %v", r)
        }
    }()
    return a / b, nil
}
fmt.Println(safeDiv(10, 2))
fmt.Println(safeDiv(1, 0))`,
            { output: "5 <nil>\n0 recovered: runtime error: integer divide by zero" }
          ),
          go(
            "Must helpers for startup code",
            "Must panics on error, which is right for values fixed in the source. A bad pattern or template is a bug that should stop the program at startup.",
            "var tmpl = template.Must(template.New(\"t\").Parse(\"Hello, {{.}}\\n\"))\nvar re = regexp.MustCompile(`^\\d{3}-\\d{4}$`)\nfmt.Print(tmpl.Execute(os.Stdout, \"Gopher\"))\nfmt.Println()\nfmt.Println(re.MatchString(\"555-0100\"))",
            { output: "Hello, Gopher\n<nil>\ntrue", note: "Execute writes the greeting and returns nil, which this snippet prints on the next line." }
          ),
          go(
            "An unrecovered panic in any goroutine kills the process",
            "recover in main does not catch a panic in another goroutine. A long-running goroutine, such as a worker, should recover at its own top and report the error.",
            `go func() { panic("worker failed") }()
time.Sleep(time.Second)
fmt.Println("never printed")`,
            { warn: "panic: worker failed", output: "panic: worker failed" }
          ),
        ],
      },
    ],
  },
  {
    id: "iterators",
    title: "Iterators",
    intro: "Go 1.23 lets you range over a function. The loop body becomes the yield function. When the loop breaks, yield returns false and the iterator must stop. Calling yield again after that panics.",
    groups: [
      {
        title: "Range over functions",
        since: 1.23,
        snippets: [
          go(
            "iter.Seq calls yield",
            "An iterator is a function that pushes values. Returning when yield is false is what makes break work.",
            `func Countdown(from int) iter.Seq[int] {
    return func(yield func(int) bool) {
        for i := from; i > 0; i-- {
            if !yield(i) {
                return
            }
        }
    }
}
for n := range Countdown(5) {
    if n == 2 {
        break
    }
    fmt.Print(n, " ")
}
fmt.Println()`,
            { since: 1.23, output: "5 4 3" }
          ),
          go(
            "Key and value pairs with iter.Seq2",
            "Seq2 yields two values, the same shape as ranging over a map or an indexed slice.",
            `func Words(s string) iter.Seq2[int, string] {
    return func(yield func(int, string) bool) {
        for i, w := range strings.Fields(s) {
            if !yield(i, w) {
                return
            }
        }
    }
}
for i, w := range Words("iterators are just functions") {
    fmt.Println(i, w)
}`,
            { since: 1.23, output: "0 iterators\n1 are\n2 just\n3 functions" }
          ),
        ],
      },
      {
        title: "Iterator helpers",
        since: 1.23,
        snippets: [
          go(
            "slices and maps speak iterators",
            "slices.All, Values, and Backward produce iterators. Collect, Sorted, and AppendSeq consume them. maps.Keys, Values, and All do the same for maps, and maps.Collect builds a map from a Seq2.",
            `names := []string{"cid", "ann", "bob"}
for i, v := range slices.Backward(names) {
    fmt.Print(i, ":", v, " ")
}
fmt.Println()
sorted := slices.Sorted(slices.Values(names))
upper := slices.Collect(func(yield func(string) bool) {
    for _, n := range sorted {
        if !yield(strings.ToUpper(n)) {
            return
        }
    }
})
fmt.Println(sorted, upper)
m := map[string]int{"a": 1, "b": 2}
fmt.Println(slices.Sorted(maps.Values(m)), len(maps.Collect(maps.All(m))))`,
            { since: 1.23, output: "2:bob 1:ann 0:cid\n[ann bob cid] [ANN BOB CID]\n[1 2] 2" }
          ),
          go(
            "A generic Filter",
            "Iterators compose lazily. Nothing runs until a loop or a consumer such as slices.Collect pulls values, and a break stops the whole chain.",
            `func Filter[T any](seq iter.Seq[T], keep func(T) bool) iter.Seq[T] {
    return func(yield func(T) bool) {
        for v := range seq {
            if keep(v) && !yield(v) {
                return
            }
        }
    }
}
evens := Filter(slices.Values([]int{1, 2, 3, 4, 5, 6}), func(n int) bool { return n%2 == 0 })
fmt.Println(slices.Collect(evens))`,
            { since: 1.23, output: "[2 4 6]" }
          ),
          go(
            "Pull iterators",
            "iter.Pull turns a push iterator into a next function, which is what you need to walk two sequences side by side. Always call stop, or the iterator's resources stay alive.",
            `next, stop := iter.Pull(slices.Values([]string{"a", "b", "c"}))
defer stop()
for {
    v, ok := next()
    if !ok {
        break
    }
    fmt.Print(v, " ")
}
fmt.Println()`,
            { since: 1.23, output: "a b c" }
          ),
        ],
      },
    ],
  },
  {
    id: "goroutines",
    title: "Goroutines & WaitGroup",
    intro: "A goroutine starts with a stack of a few kilobytes that grows on demand, so hundreds of thousands fit where the same number of OS threads would not. Cheap does not mean free: unbounded fan-out still needs a limit.",
    groups: [
      {
        title: "Starting and waiting",
        snippets: [
          go(
            "go starts a goroutine, WaitGroup waits",
            "wg.Go (Go 1.25) calls Add, starts the goroutine, and calls Done when it returns. Each goroutine here writes its own slice element, so no lock is needed. The order of execution is not defined. The result is.",
            `results := make([]string, 3)
var wg sync.WaitGroup
for i, name := range []string{"ann", "bob", "cid"} {
    wg.Go(func() { results[i] = strings.ToUpper(name) })
}
wg.Wait()
fmt.Println(results)`,
            { since: 1.25, output: "[ANN BOB CID]", note: "The per-iteration loop variable (Go 1.22) is what makes i and name safe to capture." }
          ),
          go(
            "The classic Add and Done form",
            "Call Add before the go statement, never inside the goroutine, or Wait can return first. main returning ends the process without waiting for other goroutines.",
            `var wg sync.WaitGroup
var mu sync.Mutex
total := 0
for i := 1; i <= 100; i++ {
    wg.Add(1)
    go func() {
        defer wg.Done()
        mu.Lock()
        total += i
        mu.Unlock()
    }()
}
wg.Wait()
fmt.Println(total)`,
            { output: "5050", note: "On a go line below 1.22 this loop variable is shared and the sum is wrong. Capture i as a parameter: go func(i int) { ... }(i)." }
          ),
          go(
            "How many threads and goroutines",
            "GOMAXPROCS is how many threads run Go code at once. Since Go 1.25 the default respects the container CPU limit on Linux and follows changes to it, so a pod limited to 2 CPUs no longer starts one thread per host CPU.",
            `fmt.Println(runtime.NumCPU() > 0, runtime.GOMAXPROCS(0) > 0, runtime.NumGoroutine())`,
            { output: "true true 1" }
          ),
          go(
            "A hundred thousand goroutines",
            "A goroutine starts around 2 KB of stack. The same number of OS threads would not fit. Still cap fan-out. See the semaphore in Concurrency patterns.",
            `var wg sync.WaitGroup
var done atomic.Int64
for range 100_000 {
    wg.Go(func() { done.Add(1) })
}
wg.Wait()
fmt.Println(done.Load(), "goroutines finished")`,
            { since: 1.25, output: "100000 goroutines finished" }
          ),
        ],
      },
      {
        title: "Leaks and errors",
        snippets: [
          go(
            "A goroutine blocked forever is a leak",
            "Only one result is received. The other sends block forever and keep their stacks. Buffer the channel with len(urls), or cancel the rest with a context. The goroutineleak profile in Go 1.27 finds goroutines stuck like this.",
            `func first(urls []string) string {
    ch := make(chan string)
    for _, u := range urls {
        go func() { ch <- fetch(u) }()
    }
    return <-ch
}`,
            { warn: "The goroutines that lose the race block on send forever." }
          ),
          go(
            "errgroup: wait and return the first error",
            "golang.org/x/sync/errgroup cancels the context when one goroutine fails, returns that error from Wait, and SetLimit caps how many run at once.",
            `g, ctx := errgroup.WithContext(ctx)
g.SetLimit(8)
for _, url := range urls {
    g.Go(func() error { return fetch(ctx, url) })
}
if err := g.Wait(); err != nil {
    return err
}`,
            { tag: "golang.org/x" }
          ),
        ],
      },
    ],
  },
  {
    id: "channels",
    title: "Channels & select",
    intro: "A send on an unbuffered channel waits until another goroutine receives. That handoff is also a memory synchronization point.",
    groups: [
      {
        title: "Channel basics",
        snippets: [
          go(
            "Unbuffered channels synchronize",
            "make(chan T) has no buffer. The sender and the receiver meet at the send.",
            `ch := make(chan string)
go func() { ch <- "ping" }()
fmt.Println(<-ch)`,
            { output: "ping" }
          ),
          go(
            "Buffered channels, close, and range",
            "A buffered send waits only when the buffer is full. After close, receivers drain what is left, then get the zero value and ok == false, and range ends. Only the sender closes. Sending on a closed channel panics.",
            `jobs := make(chan int, 3)
jobs <- 1
jobs <- 2
fmt.Println(len(jobs), cap(jobs))
close(jobs)
for j := range jobs {
    fmt.Print(j, " ")
}
v, ok := <-jobs
fmt.Println(v, ok)`,
            { output: "2 3\n1 2 0 false" }
          ),
          go(
            "Deadlock",
            "The send waits for a receiver that can never run, because the same goroutine would have to run it. When every goroutine is blocked, the runtime stops the process.",
            `ch := make(chan int)
ch <- 1
fmt.Println(<-ch)`,
            { warn: "fatal error: all goroutines are asleep - deadlock!", output: "fatal error: all goroutines are asleep - deadlock!" }
          ),
        ],
      },
      {
        title: "select",
        snippets: [
          go(
            "Wait on several channels, with a timeout",
            "select blocks until one case can proceed and picks at random when several can. time.After receives after the duration. Since Go 1.23, unreferenced timers are collected even if they never fire.",
            `fast := make(chan string, 1)
slow := make(chan string, 1)
go func() { time.Sleep(10 * time.Millisecond); fast <- "fast" }()
go func() { time.Sleep(2 * time.Second); slow <- "slow" }()
for range 2 {
    select {
    case m := <-fast:
        fmt.Println(m)
    case m := <-slow:
        fmt.Println(m)
    case <-time.After(200 * time.Millisecond):
        fmt.Println("timeout")
    }
}`,
            { output: "fast\ntimeout" }
          ),
          go(
            "Non-blocking send and receive",
            "A default case runs when no other case is ready, which turns select into a try-send or try-receive. Useful for dropping metrics under load instead of blocking the request.",
            `ch := make(chan int, 1)
for i := range 3 {
    select {
    case ch <- i:
        fmt.Println("sent", i)
    default:
        fmt.Println("full, dropped", i)
    }
}
select {
case v := <-ch:
    fmt.Println("got", v)
default:
    fmt.Println("empty")
}`,
            { output: "sent 0\nfull, dropped 1\nfull, dropped 2\ngot 0" }
          ),
          go(
            "Direction in types, nil to disable a case",
            "chan<- int can only send and <-chan int can only receive. The compiler enforces it. Setting a channel variable to nil inside a select turns that case off, for example after its channel is closed.",
            `func producer(out chan<- int) {
    for i := range 3 {
        out <- i
    }
    close(out)
}
func consumer(in <-chan int) (sum int) {
    for v := range in {
        sum += v
    }
    return
}
ch := make(chan int)
go producer(ch)
fmt.Println(consumer(ch))
var off chan int
select {
case <-off:
    fmt.Println("never")
default:
    fmt.Println("a nil channel is never ready")
}`,
            { output: "3\na nil channel is never ready" }
          ),
        ],
        tables: [
          {
            title: "What each channel operation does",
            columns: ["Operation", "nil channel", "open channel", "closed channel"],
            rows: [
              ["Send ch <- v", "blocks forever", "waits for room or a receiver", "panics"],
              ["Receive <-ch", "blocks forever", "waits for a value", "zero value, ok is false"],
              ["close(ch)", "panics", "closes", "panics"],
              ["len(ch), cap(ch)", "0", "items in the buffer, buffer size", "items left, buffer size"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "mutex",
    title: "Mutexes & Atomics",
    intro: "The zero Mutex is unlocked and ready. Put it next to the fields it guards, use pointer receivers, and never copy a struct that contains one. go vet's copylocks check catches copies.",
    groups: [
      {
        title: "Mutexes",
        snippets: [
          go(
            "Guard shared state with a Mutex",
            "Lock and Unlock around every read and write of the guarded fields. defer Unlock so a panic or an early return still releases it.",
            `type Counter struct {
    mu sync.Mutex
    m  map[string]int
}
func (c *Counter) Inc(key string) {
    c.mu.Lock()
    defer c.mu.Unlock()
    c.m[key]++
}
c := &Counter{m: map[string]int{}}
var wg sync.WaitGroup
for range 1000 {
    wg.Go(func() { c.Inc("hits") })
}
wg.Wait()
fmt.Println(c.m["hits"])`,
            { since: 1.25, output: "1000", note: "A value receiver copies the mutex. The checker at the top of this page flags that." }
          ),
          go(
            "RWMutex for read-heavy data",
            "Many readers can hold RLock together. Lock waits for all of them. It pays off when reads greatly outnumber writes and the critical section is not tiny. Otherwise a plain Mutex is faster.",
            `type Cache struct {
    mu   sync.RWMutex
    data map[string]string
}
func (c *Cache) Get(k string) (string, bool) {
    c.mu.RLock()
    defer c.mu.RUnlock()
    v, ok := c.data[k]
    return v, ok
}
func (c *Cache) Set(k, v string) {
    c.mu.Lock()
    defer c.mu.Unlock()
    c.data[k] = v
}`
          ),
        ],
      },
      {
        title: "Once, atomics, Map, and Pool",
        snippets: [
          go(
            "Run once, lazily",
            "sync.OnceValue and OnceFunc (Go 1.21) wrap sync.Once around a function. The first call runs it. Every later call returns the same result, safely from any goroutine.",
            `var config = sync.OnceValue(func() map[string]string {
    fmt.Println("loading config")
    return map[string]string{"env": "prod"}
})
fmt.Println(config()["env"])
fmt.Println(config()["env"])`,
            { since: 1.21, output: "loading config\nprod\nprod" }
          ),
          go(
            "Typed atomics",
            "atomic.Int64, Bool, and Pointer[T] cannot be touched non-atomically by mistake and are always 64-bit aligned, even on 32-bit targets. go fix in Go 1.27 rewrites the old atomic.AddInt64 style.",
            `var hits atomic.Int64
var ready atomic.Bool
var wg sync.WaitGroup
for range 500 {
    wg.Go(func() { hits.Add(1) })
}
wg.Wait()
ready.Store(true)
fmt.Println(hits.Load(), ready.Load(), hits.CompareAndSwap(500, 0), hits.Load())`,
            { since: 1.25, output: "500 true true 0", note: "The typed atomics themselves are Go 1.19. wg.Go in this snippet is Go 1.25." }
          ),
          go(
            "sync.Map and sync.Pool",
            "sync.Map suits keys written once and read many times, or goroutines touching disjoint keys. Otherwise a map plus a Mutex is simpler and typed. A Pool keeps temporary objects to reuse and may drop them at any garbage collection.",
            `var seen sync.Map
seen.Store("a", 1)
v, loaded := seen.LoadOrStore("a", 2)
fmt.Println(v, loaded)
bufPool := sync.Pool{New: func() any { return new(bytes.Buffer) }}
buf := bufPool.Get().(*bytes.Buffer)
buf.WriteString("reuse me")
fmt.Println(buf.Len())
buf.Reset()
bufPool.Put(buf)`,
            { output: "1 true\n8" }
          ),
          sh(
            "The race detector",
            "The race detector reports two goroutines touching the same memory without synchronization while at least one writes. It only sees races that happen during the run, so run tests with -race in CI. It needs cgo and roughly doubles memory and time.",
            `go test -race ./...
go run -race .`,
            { note: "A hit looks like WARNING: DATA RACE, with the two stacks." }
          ),
        ],
      },
    ],
  },
  {
    id: "context",
    title: "context",
    intro: "Pass ctx as the first parameter of anything that does I/O or may block, and always call cancel, usually with defer, to release the timer.",
    groups: [
      {
        title: "Cancellation and deadlines",
        snippets: [
          go(
            "WithTimeout and ctx.Done",
            "Done is closed when the context is canceled or times out. Err says which.",
            `func slowWork(ctx context.Context) error {
    select {
    case <-time.After(time.Second):
        return nil
    case <-ctx.Done():
        return ctx.Err()
    }
}
ctx, cancel := context.WithTimeout(context.Background(), 50*time.Millisecond)
defer cancel()
err := slowWork(ctx)
fmt.Println(err, errors.Is(err, context.DeadlineExceeded))`,
            { output: "context deadline exceeded true" }
          ),
          go(
            "Cancel a tree of work",
            "Canceling a parent cancels every context derived from it. That is how one request's cancellation stops its queries and HTTP calls.",
            `ctx, cancel := context.WithCancel(context.Background())
child, stop := context.WithTimeout(ctx, time.Hour)
defer stop()
cancel()
<-child.Done()
fmt.Println(ctx.Err(), child.Err())`,
            { output: "context canceled context canceled" }
          ),
          go(
            "Say why with a cause",
            "ctx.Err() only says canceled or deadline exceeded. context.Cause returns the error you passed, which makes logs readable. WithCancelCause and WithTimeoutCause arrived in Go 1.21.",
            `ctx, cancel := context.WithCancelCause(context.Background())
cancel(errors.New("user logged out"))
fmt.Println(ctx.Err())
fmt.Println(context.Cause(ctx))
tctx, tcancel := context.WithTimeoutCause(context.Background(), time.Millisecond, errors.New("payment API too slow"))
defer tcancel()
<-tctx.Done()
fmt.Println(tctx.Err(), "|", context.Cause(tctx))`,
            { since: 1.21, output: "context canceled\nuser logged out\ncontext deadline exceeded | payment API too slow" }
          ),
        ],
      },
      {
        title: "Values and helpers",
        snippets: [
          go(
            "Request-scoped values with a private key type",
            "An unexported key type means no other package can overwrite your value by accident. Keep context values for request data such as a user, a trace id, or a deadline. Pass real parameters as parameters.",
            `type ctxKey struct{}
func WithUser(ctx context.Context, name string) context.Context {
    return context.WithValue(ctx, ctxKey{}, name)
}
func User(ctx context.Context) (string, bool) {
    name, ok := ctx.Value(ctxKey{}).(string)
    return name, ok
}
ctx := WithUser(context.Background(), "ann")
fmt.Println(User(ctx))
fmt.Println(User(context.Background()))`,
            { output: "ann true\n false" }
          ),
          go(
            "AfterFunc and WithoutCancel",
            "AfterFunc (Go 1.21) runs a function in its own goroutine once the context is done. WithoutCancel keeps the values but drops cancellation, for work such as an audit log that must finish after the request ends.",
            `ctx, cancel := context.WithCancel(context.Background())
done := make(chan struct{})
context.AfterFunc(ctx, func() {
    fmt.Println("cleanup after cancel")
    close(done)
})
detached := context.WithoutCancel(ctx)
cancel()
<-done
fmt.Println(ctx.Err(), detached.Err())`,
            { since: 1.21, output: "cleanup after cancel\ncontext canceled <nil>" }
          ),
        ],
        tables: [
          {
            title: "context rules",
            columns: ["Do", "Do not"],
            rows: [
              ["Pass ctx as the first parameter, named ctx", "Store a Context in a struct field"],
              ["Use r.Context() in handlers and t.Context() in tests", "Call context.Background() deep inside library code"],
              ["Call cancel on every path, usually with defer", "Pass a nil Context. Use context.TODO() while refactoring"],
              ["Select on ctx.Done() in a long loop", "Use context values for optional function parameters"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "patterns",
    title: "Concurrency Patterns",
    groups: [
      {
        title: "Worker pool",
        snippets: [
          go(
            "A fixed number of workers",
            "Closing jobs ends the workers' range loops. A separate goroutine closes results once every worker is done, which ends the collecting loop. Results arrive in any order, hence the sort.",
            `jobs := make(chan int)
results := make(chan int)
var wg sync.WaitGroup
for range 3 {
    wg.Go(func() {
        for n := range jobs {
            results <- n * n
        }
    })
}
go func() {
    for i := 1; i <= 5; i++ {
        jobs <- i
    }
    close(jobs)
}()
go func() {
    wg.Wait()
    close(results)
}()
var out []int
for r := range results {
    out = append(out, r)
}
slices.Sort(out)
fmt.Println(out)`,
            { since: 1.25, output: "[1 4 9 16 25]" }
          ),
          go(
            "Pipeline stages connected by channels",
            "Each stage owns and closes its output channel. For stages that can stop early, pass a context and select on ctx.Done() around every send so upstream goroutines do not leak.",
            `func gen(nums ...int) <-chan int {
    out := make(chan int)
    go func() {
        defer close(out)
        for _, n := range nums {
            out <- n
        }
    }()
    return out
}
func square(in <-chan int) <-chan int {
    out := make(chan int)
    go func() {
        defer close(out)
        for n := range in {
            out <- n * n
        }
    }()
    return out
}
for v := range square(square(gen(1, 2, 3))) {
    fmt.Print(v, " ")
}
fmt.Println()`,
            { output: "1 16 81" }
          ),
        ],
      },
      {
        title: "Limiting concurrency",
        snippets: [
          go(
            "A buffered channel as a semaphore",
            "At most cap(sem) goroutines hold a slot. errgroup.SetLimit and golang.org/x/sync/semaphore do the same with errors and weights.",
            `sem := make(chan struct{}, 2)
var running, peak atomic.Int32
var wg sync.WaitGroup
for range 6 {
    wg.Go(func() {
        sem <- struct{}{}
        defer func() { <-sem }()
        n := running.Add(1)
        for {
            p := peak.Load()
            if n <= p || peak.CompareAndSwap(p, n) {
                break
            }
        }
        time.Sleep(10 * time.Millisecond)
        running.Add(-1)
    })
}
wg.Wait()
fmt.Println("most at once:", peak.Load())`,
            { since: 1.25, output: "most at once: 2" }
          ),
          go(
            "Fan-in: merge several channels",
            "Each input is drained by its own goroutine. The merge closes its output after every input is closed and drained.",
            `func merge[T any](chans ...<-chan T) <-chan T {
    out := make(chan T)
    var wg sync.WaitGroup
    for _, c := range chans {
        wg.Go(func() {
            for v := range c {
                out <- v
            }
        })
    }
    go func() { wg.Wait(); close(out) }()
    return out
}
a, b := make(chan string, 2), make(chan string, 2)
a <- "a1"
a <- "a2"
b <- "b1"
close(a)
close(b)
var got []string
for v := range merge(a, b) {
    got = append(got, v)
}
slices.Sort(got)
fmt.Println(got)`,
            { since: 1.25, output: "[a1 a2 b1]" }
          ),
          go(
            "Rate limit with a ticker",
            "A ticker spaces work evenly. For bursts plus an average rate, golang.org/x/time/rate implements a token bucket with Wait(ctx) and Allow(). Stop the ticker when you are done. Since Go 1.23 an unstopped ticker can be collected, but Stop is still the clear signal.",
            `tick := time.NewTicker(20 * time.Millisecond)
defer tick.Stop()
start := time.Now()
for i := range 3 {
    <-tick.C
    fmt.Println("request", i)
}
fmt.Println(time.Since(start) >= 60*time.Millisecond)`,
            { output: "request 0\nrequest 1\nrequest 2\ntrue" }
          ),
        ],
      },
    ],
  },
];
