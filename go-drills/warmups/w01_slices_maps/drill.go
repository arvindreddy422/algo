package w01

import (
	"slices"
	"sync"
	"unsafe"
)

func DetachCopy(big []byte, n int) []byte {
	if n <= 0 {
		return []byte{}
	}
	if n > len(big) {
		n = len(big)
	}
	out := make([]byte, n)
	copy(out, big[:n])
	return out
}

func SafeSubsliceAppend(orig []int, k, add int) []int {
	if k > len(orig) {
		k = len(orig)
	}
	sub := orig[:k:k] // full-slice expression caps capacity at k
	return append(sub, add)
}

type Counter struct {
	mu sync.RWMutex
	m  map[string]int
}

func NewCounter() *Counter { return &Counter{m: make(map[string]int)} }

func (c *Counter) Inc(k string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.m == nil {
		c.m = make(map[string]int)
	}
	c.m[k]++
}

func (c *Counter) Get(k string) int {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return c.m[k]
}

type Loose struct {
	A bool
	N int64
	B bool
}

type Tight struct {
	N int64
	A bool
	B bool
}

func StructSizes() (loose, tight uintptr) {
	return unsafe.Sizeof(Loose{}), unsafe.Sizeof(Tight{})
}

func CloneSlice[T any](s []T) []T { return slices.Clone(s) }
