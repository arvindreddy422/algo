import type { CheatSection } from "@/lib/cheatsheets/types";
import { go, sh } from "@/lib/cheatsheets/go/snippet";

export const goSectionsPart2: CheatSection[] = [
  {
    id: "slices",
    title: "Arrays & Slices",
    intro: "An array's length is part of its type, and assigning it copies every element. A slice is a three-word header (pointer, length, capacity) over an array. Almost all Go code uses slices.",
    groups: [
      {
        title: "Arrays and slices",
        snippets: [
          go(
            "Arrays are values, slices are views",
            "Copying an array copies the elements. Copying a slice copies the header, so both names share the elements.",
            `a := [3]int{1, 2, 3}
b := a
b[0] = 99
fmt.Println(a, b, len(a))
s := []int{1, 2, 3}
t := s
t[0] = 99
fmt.Println(s, t)
auto := [...]string{"x", "y"}
fmt.Println(len(auto))`,
            { output: "[1 2 3] [99 2 3] 3\n[99 2 3] [99 2 3]\n2" }
          ),
          go(
            "make, append, len, and cap",
            "append may point at a new, larger array once capacity runs out, so always assign the result back. make([]T, 0, n) preallocates when you know the final size.",
            `s := make([]int, 0, 2)
for i := range 5 {
    s = append(s, i)
    fmt.Println(len(s), cap(s), s)
}
s = append(s, []int{7, 8}...)
fmt.Println(s)`,
            { output: "1 2 [0]\n2 2 [0 1]\n3 4 [0 1 2]\n4 4 [0 1 2 3]\n5 8 [0 1 2 3 4]\n[0 1 2 3 4 7 8]" }
          ),
          go(
            "Slicing shares the backing array",
            "s[a:b] shares memory and its capacity runs to the end of the original array, so append can overwrite elements the caller still uses. The full slice expression s[a:b:c] caps the capacity and forces the next append to copy.",
            `nums := []int{0, 1, 2, 3, 4, 5}
mid := nums[2:4]
mid[0] = 20
fmt.Println(nums, mid, len(mid), cap(mid))
mid = append(mid, 30)
fmt.Println(nums)
safe := nums[2:4:4]
safe = append(safe, 40)
fmt.Println(nums, safe)`,
            { output: "[0 1 20 3 4 5] [20 3] 2 4\n[0 1 20 3 30 5]\n[0 1 20 3 30 5] [20 3 40]", warn: "Appending to a sub-slice can overwrite the caller's elements." }
          ),
          go(
            "copy, clone, and 2D slices",
            "copy copies min(len(dst), len(src)) elements and returns how many. There is no built-in 2D slice: make the outer slice, then each row. slices.Clone copies the header's elements into a new array.",
            `src := []int{1, 2, 3}
dst := make([]int, 2)
n := copy(dst, src)
fmt.Println(n, dst)
c := slices.Clone(src)
c[0] = 100
fmt.Println(src, c)
grid := make([][]rune, 2)
for i := range grid {
    grid[i] = []rune("..")
}
grid[1][0] = '#'
for _, row := range grid {
    fmt.Println(string(row))
}`,
            { output: "2 [1 2]\n[1 2 3] [100 2 3]\n..\n#." }
          ),
        ],
      },
      {
        title: "The slices package",
        since: 1.21,
        snippets: [
          go(
            "Sort, search, and compare",
            "The generic slices package replaced most uses of sort and hand-written loops. Compact removes consecutive duplicates, so sort first when you want every duplicate gone.",
            `s := []int{5, 2, 8, 2, 9}
slices.Sort(s)
fmt.Println(s, slices.Contains(s, 8), slices.Index(s, 8))
i, found := slices.BinarySearch(s, 5)
fmt.Println(i, found, slices.Max(s), slices.Min(s))
fmt.Println(slices.Compact(s), slices.Equal([]int{1}, []int{1}))`,
            { since: 1.21, output: "[2 2 5 8 9] true 3\n2 true 9 2\n[2 5 8 9] true" }
          ),
          go(
            "Sort structs by a field",
            "The compare function returns negative, zero, or positive. cmp.Or (Go 1.22) returns its first non-zero argument, which chains keys: age descending, then name.",
            `type User struct {
    Name string
    Age  int
}
users := []User{{"ann", 31}, {"bob", 25}, {"cid", 31}}
slices.SortStableFunc(users, func(a, b User) int {
    return cmp.Or(cmp.Compare(b.Age, a.Age), cmp.Compare(a.Name, b.Name))
})
fmt.Println(users)
fmt.Println(slices.IndexFunc(users, func(u User) bool { return u.Name == "bob" }))`,
            { since: 1.22, output: "[{ann 31} {cid 31} {bob 25}]\n2" }
          ),
          go(
            "Insert, delete, and filter in place",
            "Delete and DeleteFunc zero the tail past the new length since Go 1.22, so dropped pointers can be collected.",
            `s := []string{"a", "b", "c", "d"}
s = slices.Insert(s, 1, "x")
s = slices.Delete(s, 3, 4)
fmt.Println(s)
nums := []int{1, 2, 3, 4, 5, 6}
nums = slices.DeleteFunc(nums, func(n int) bool { return n%2 == 0 })
slices.Reverse(nums)
fmt.Println(nums, len(nums))`,
            { since: 1.21, output: "[a x b d]\n[5 3 1] 3" }
          ),
          go(
            "Chunks and repeats",
            "Chunk yields sub-slices that share the original array. Repeat allocates a new slice.",
            `for c := range slices.Chunk([]int{1, 2, 3, 4, 5}, 2) {
    fmt.Print(c, " ")
}
fmt.Println(slices.Repeat([]string{"ab"}, 3))`,
            { since: 1.23, output: "[1 2] [3 4] [5] [ab ab ab]" }
          ),
        ],
      },
    ],
  },
  {
    id: "maps",
    title: "Maps",
    intro: "Reading a missing key returns the zero value, so use the comma-ok form when zero is a real value. delete on a missing key does nothing. fmt prints maps with sorted keys, but range order is random.",
    groups: [
      {
        title: "Map basics",
        snippets: [
          go(
            "Create, read, write, delete",
            "A composite literal or make creates a map you can write. A missing key reads as zero.",
            `ages := map[string]int{"ann": 31, "bob": 25}
ages["cid"] = 40
fmt.Println(ages["ann"], ages["zoe"], len(ages))
age, ok := ages["zoe"]
fmt.Println(age, ok)
delete(ages, "bob")
if v, ok := ages["cid"]; ok {
    fmt.Println("cid is", v)
}
fmt.Println(ages)`,
            { output: "31 0 3\n0 false\ncid is 40\nmap[ann:31 cid:40]" }
          ),
          go(
            "Writing to a nil map panics",
            "A declared but unmade map is nil. Reading works. Writing panics. Create it with make or a literal, and do that in a constructor when the map is a struct field.",
            `var m map[string]int
fmt.Println(m["x"], len(m))
m["x"] = 1`,
            { warn: "panic: assignment to entry in nil map", output: "0 0\npanic: assignment to entry in nil map" }
          ),
          go(
            "Iterate in a stable order",
            "Map iteration order is deliberately randomized. maps.Keys returns an iterator and slices.Sorted collects and sorts it, both since Go 1.23.",
            `stock := map[string]int{"pear": 3, "apple": 5, "fig": 1}
for _, k := range slices.Sorted(maps.Keys(stock)) {
    fmt.Println(k, stock[k])
}`,
            { since: 1.23, output: "apple 5\nfig 1\npear 3" }
          ),
        ],
      },
      {
        title: "Common map patterns",
        snippets: [
          go(
            "Counting, grouping, and sets",
            "count[w]++ works on a missing key because it starts at zero, and append works on a nil slice. map[K]struct{} is a set whose values take no memory.",
            `words := strings.Fields("the cat and the hat and the bat")
count := map[string]int{}
for _, w := range words {
    count[w]++
}
byLen := map[int][]string{}
for w := range count {
    byLen[len(w)] = append(byLen[len(w)], w)
}
seen := map[string]struct{}{}
seen["the"] = struct{}{}
_, dup := seen["the"]
fmt.Println(count["the"], len(byLen[3]), dup)`,
            { output: "3 5 true", note: "the, cat, and, hat, bat are the five 3-letter words." }
          ),
          go(
            "Map values are not addressable",
            "A map element may move when the map grows, so you cannot take its address or assign to a field of it. Read, change, and write back the whole value, or store pointers.",
            `type Point struct{ X, Y int }
m := map[string]Point{"a": {1, 2}}
p := m["a"]
p.X = 10
m["a"] = p
fmt.Println(m["a"].X)`,
            { output: "10", note: "m[\"a\"].X = 10 does not compile: cannot assign to struct field in map." }
          ),
          go(
            "The maps package and clear",
            "clear (Go 1.21) deletes every entry and keeps the allocated space for reuse. maps.Clone is a shallow copy: slices or pointers inside are still shared.",
            `a := map[string]int{"x": 1, "y": 2}
b := maps.Clone(a)
maps.Copy(b, map[string]int{"z": 3})
maps.DeleteFunc(b, func(k string, v int) bool { return v == 1 })
fmt.Println(a, b, maps.Equal(a, b))
clear(a)
fmt.Println(a, len(a))`,
            { since: 1.21, output: "map[x:1 y:2] map[y:2 z:3] false\nmap[] 0" }
          ),
          go(
            "Maps are not safe for concurrent writes",
            "The runtime detects concurrent map writes on a best-effort basis and stops the whole program. It cannot be recovered. Guard the map with a sync.Mutex, or use sync.Map when keys are written once and read many times.",
            `m := map[int]int{}
var wg sync.WaitGroup
for i := range 100 {
    wg.Go(func() { m[i] = i })
}
wg.Wait()`,
            { since: 1.25, warn: "fatal error: concurrent map writes", note: "wg.Go is Go 1.25. The fatal error is the point: do not share a map across goroutines without a lock." }
          ),
        ],
      },
    ],
  },
  {
    id: "structs",
    title: "Structs & Embedding",
    intro: "Name the fields in a composite literal. A positional literal breaks when a field is added. A pointer to a struct does not need an explicit dereference: p.Admin is (*p).Admin.",
    groups: [
      {
        title: "Structs",
        snippets: [
          go(
            "Define, create, and compare",
            "Structs compare with == when every field is comparable. A slice field makes the struct incomparable. Anonymous structs are useful for one-off values.",
            `type User struct {
    ID     int
    Name   string
    Emails []string
    Admin  bool
}
u := User{ID: 1, Name: "ann"}
u.Emails = append(u.Emails, "ann@example.com")
p := &u
p.Admin = true
fmt.Printf("%v\\n%+v\\n", u, u)
point := struct{ X, Y int }{3, 4}
fmt.Println(point.X, point == struct{ X, Y int }{3, 4})`,
            { output: "{1 ann [ann@example.com] true}\n{ID:1 Name:ann Emails:[ann@example.com] Admin:true}\n3 true" }
          ),
          go(
            "Constructors and functional options",
            "Go has no constructors. A New function sets defaults and invariants. Functional options keep a library signature stable as settings are added. A Config struct is simpler for application code.",
            `type Server struct {
    addr    string
    timeout time.Duration
}
type Option func(*Server)

func WithTimeout(d time.Duration) Option {
    return func(s *Server) { s.timeout = d }
}
func NewServer(addr string, opts ...Option) *Server {
    s := &Server{addr: addr, timeout: 30 * time.Second}
    for _, o := range opts {
        o(s)
    }
    return s
}
s := NewServer(":8080", WithTimeout(5*time.Second))
fmt.Println(s.addr, s.timeout)`,
            { output: ":8080 5s" }
          ),
        ],
      },
      {
        title: "Embedding",
        snippets: [
          go(
            "Promoted fields and methods",
            "An embedded type's fields and methods are promoted onto the outer struct, and the outer type satisfies the same interfaces. It is composition, not inheritance: Hello still receives a Person.",
            `type Person struct{ Name string }
func (p Person) Hello() string { return "hi, I am " + p.Name }

type Employee struct {
    Person
    Company string
}
e := Employee{Person: Person{Name: "ann"}, Company: "acme"}
fmt.Println(e.Name, e.Hello(), e.Person.Name)`,
            { output: "ann hi, I am ann ann" }
          ),
          go(
            "Promoted names in struct literals",
            "Since Go 1.27 a literal may name a promoted field directly. Before that the literal had to spell Pin{Point: Point{X: 1, Y: 2}, Label: \"home\"}.",
            `type Point struct{ X, Y int }
type Pin struct {
    Point
    Label string
}
p := Pin{X: 1, Y: 2, Label: "home"}
fmt.Printf("%+v\\n", p)`,
            { since: 1.27, output: "{Point:{X:1 Y:2} Label:home}" }
          ),
        ],
      },
      {
        title: "Tags and layout",
        snippets: [
          go(
            "Read struct tags with reflect",
            "Tags are key:\"value\" pairs separated by spaces. A space after the colon silently breaks them, which go vet reports. reflect.TypeFor arrived in Go 1.22 and the Type.Fields iterator in Go 1.26.",
            [
              "type Item struct {",
              "    SKU   string  `json:\"sku\" db:\"sku_code\"`",
              "    Price float64 `json:\"price,omitzero\"`",
              "}",
              "t := reflect.TypeFor[Item]()",
              "for f := range t.Fields() {",
              "    fmt.Println(f.Name, f.Tag.Get(\"json\"), f.Tag.Get(\"db\"))",
              "}",
            ].join("\n"),
            { since: 1.26, output: "SKU sku sku_code\nPrice price,omitzero" }
          ),
          go(
            "Field order changes the size",
            "Fields are aligned to their size, and padding fills the gaps. Ordering from largest alignment to smallest saves memory in a large slice. struct{} takes no space. The layout tool at the top of this page does the arithmetic for 64-bit and 32-bit targets.",
            `type Loose struct {
    a bool
    b int64
    c bool
}
type Tight struct {
    b int64
    a bool
    c bool
}
fmt.Println(unsafe.Sizeof(Loose{}), unsafe.Sizeof(Tight{}), unsafe.Sizeof(struct{}{}))`,
            { output: "24 16 0", note: "On amd64. On 386, int64 aligns to 4 and the sizes are 16 and 12." }
          ),
        ],
      },
    ],
  },
  {
    id: "pointers",
    title: "Pointers & Memory",
    intro: "There is no pointer arithmetic outside package unsafe. Returning a pointer to a local variable is safe: the compiler moves it to the heap when it outlives the function.",
    groups: [
      {
        title: "Pointers",
        snippets: [
          go(
            "& takes an address, * follows it",
            "A nil pointer compares equal to nil. Following it panics.",
            `x := 10
p := &x
*p = 20
fmt.Println(x, *p, p != nil)
var q *int
fmt.Println(q == nil)`,
            { output: "20 20 true\ntrue" }
          ),
          go(
            "Everything is passed by value",
            "Arguments are copies. A struct copy does not change the caller. A pointer copy points at the same value. A slice, map, or channel header contains a pointer, so a function can change elements, but append to a slice parameter is not seen by the caller unless the header is returned.",
            `type Counter struct{ N int }
incValue := func(c Counter) { c.N++ }
incPointer := func(c *Counter) { c.N++ }
addItem := func(s []int) { s[0] = 99 }
c := Counter{}
incValue(c)
incPointer(&c)
s := []int{1, 2}
addItem(s)
fmt.Println(c.N, s)`,
            { output: "1 [99 2]" }
          ),
          go(
            "Nil pointer dereference",
            "Check for nil before following pointers that may be unset, such as optional fields and map values of pointer type. The panic names the exact access.",
            `type Node struct{ Val int }
var n *Node
fmt.Println(n == nil)
fmt.Println(n.Val)`,
            { warn: "panic: runtime error: invalid memory address or nil pointer dereference", output: "true\npanic: invalid memory address or nil pointer dereference" }
          ),
        ],
      },
      {
        title: "Memory and the collector",
        snippets: [
          sh(
            "See what escapes to the heap",
            "Values that outlive their function, or that are too large or dynamically sized, go on the heap and cost garbage collection. Returning values instead of pointers, and preallocating slices, keeps hot paths on the stack.",
            `go build -gcflags=-m ./... 2>&1 | grep escape`,
            { output: "./main.go: &User{...} escapes to heap" }
          ),
          sh(
            "Tune the collector",
            "Go 1.26 made the Green Tea collector the default, cutting GC overhead on typical programs. GOMEMLIMIT (Go 1.19) makes the collector work harder as the process nears the limit instead of running out of memory. GOGC=100 is the default.",
            `GOGC=200 ./app              # collect less often, use more memory
GOMEMLIMIT=1GiB ./app       # soft memory limit, useful in containers
GODEBUG=gctrace=1 ./app     # one line per collection
# debug.SetMemoryLimit(1 << 30) from inside the process`,
            { note: "Green Tea is the default collector in Go 1.26." }
          ),
          go(
            "Weak pointers and cleanups",
            "A weak pointer does not keep its object alive, which suits caches. runtime.AddCleanup replaces SetFinalizer: the cleanup receives a separate argument, must not refer to the object, and runs on a background goroutine after a collection.",
            `type Blob struct{ data []byte }
done := make(chan int, 1)
b := &Blob{data: make([]byte, 1<<20)}
w := weak.Make(b)
runtime.AddCleanup(b, func(n int) { done <- n }, len(b.data))
fmt.Println("alive:", w.Value() != nil)
b = nil
runtime.GC()
select {
case n := <-done:
    fmt.Println("cleaned", n, "weak nil:", w.Value() == nil)
case <-time.After(time.Second):
    fmt.Println("no cleanup yet")
}`,
            { since: 1.24, note: "The cleanup can lag a collection, so the timeout branch is a real outcome. Do not depend on finalizers for correctness." }
          ),
        ],
      },
    ],
  },
  {
    id: "functions",
    title: "Functions & Closures",
    intro: "Returning (value, error) is the convention for anything that can fail. The error is the last result.",
    groups: [
      {
        title: "Functions",
        snippets: [
          go(
            "Multiple results and named results",
            "Named results document what comes back and allow a bare return. Keep bare return to short functions, where the names are still in view.",
            `func divmod(a, b int) (q, r int, err error) {
    if b == 0 {
        return 0, 0, errors.New("division by zero")
    }
    q, r = a/b, a%b
    return
}
q, r, err := divmod(17, 5)
fmt.Println(q, r, err)
_, _, err = divmod(1, 0)
fmt.Println(err)`,
            { output: "3 2 <nil>\ndivision by zero" }
          ),
          go(
            "Variadic parameters",
            "Inside the function, nums is a []int. Passing xs... hands over that slice's backing array, so the function can modify the caller's elements.",
            `func sum(label string, nums ...int) string {
    total := 0
    for _, n := range nums {
        total += n
    }
    return fmt.Sprintf("%s=%d (%d args)", label, total, len(nums))
}
fmt.Println(sum("none"))
fmt.Println(sum("three", 1, 2, 3))
fmt.Println(sum("slice", []int{4, 5}...))`,
            { output: "none=0 (0 args)\nthree=6 (3 args)\nslice=9 (2 args)" }
          ),
        ],
      },
      {
        title: "Closures",
        snippets: [
          go(
            "A function that remembers its variables",
            "The closure captures the variable n itself, not a copy of the value, and keeps it alive after counter returns. Each call to counter makes a new n.",
            `func counter() func() int {
    n := 0
    return func() int {
        n++
        return n
    }
}
next := counter()
fmt.Println(next(), next(), next())
fmt.Println(counter()())`,
            { output: "1 2 3\n1" }
          ),
          go(
            "Function types and method values",
            "Functions are values. r.Replace is a method value: a function bound to its receiver. Function values compare only with nil.",
            `type Transform func(string) string
func apply(s string, fs ...Transform) string {
    for _, f := range fs {
        s = f(s)
    }
    return s
}
r := strings.NewReplacer("a", "4", "e", "3")
fmt.Println(apply("  leet speak ", strings.TrimSpace, strings.ToUpper))
fmt.Println(apply("leet speak", r.Replace))`,
            { output: "LEET SPEAK\nl33t sp34k" }
          ),
        ],
      },
      {
        title: "defer",
        snippets: [
          go(
            "Runs at return, last in first out",
            "Deferred calls run when the function returns, in reverse order, including after a panic. Their arguments are evaluated when the defer statement runs, which is why x was still 10.",
            `func main() {
    for i := range 3 {
        defer fmt.Println("deferred", i)
    }
    x := 10
    defer fmt.Println("x was", x)
    x = 20
    fmt.Println("body done, x =", x)
}`,
            { output: "body done, x = 20\nx was 10\ndeferred 2\ndeferred 1\ndeferred 0" }
          ),
          go(
            "Clean up right after acquiring",
            "Put the defer immediately after a successful acquire so every return path releases the resource. For a file you wrote, also check the error from Close: a failed Close can mean lost data.",
            `f, err := os.Open(path)
if err != nil {
    return err
}
defer f.Close()

mu.Lock()
defer mu.Unlock()`
          ),
          go(
            "defer can change named results",
            "A deferred closure runs after the return value is set and can still change a named result. That is how a close error, or a recovered panic, is reported to the caller.",
            `func closeFile() error { return errors.New("close failed: disk full") }
func save() (err error) {
    defer func() {
        if cerr := closeFile(); cerr != nil && err == nil {
            err = cerr
        }
    }()
    return nil
}
fmt.Println(save())`,
            { output: "close failed: disk full" }
          ),
        ],
      },
    ],
  },
];
