package p09

import (
	"container/list"
	"sync"
	"time"
)

type entry[K comparable, V any] struct {
	key K
	val V
	exp time.Time
}

type Cache[K comparable, V any] struct {
	mu    sync.Mutex
	cap   int
	items map[K]*list.Element
	order *list.List
	nowFn func() time.Time
	stop  chan struct{}
	once  sync.Once
}

func NewCache[K comparable, V any](capacity int, reapInterval time.Duration, nowFn func() time.Time) *Cache[K, V] {
	if nowFn == nil {
		nowFn = time.Now
	}
	c := &Cache[K, V]{
		cap:   capacity,
		items: make(map[K]*list.Element, capacity),
		order: list.New(),
		nowFn: nowFn,
		stop:  make(chan struct{}),
	}
	if reapInterval > 0 {
		go c.reaper(reapInterval)
	}
	return c
}

func (c *Cache[K, V]) reaper(interval time.Duration) {
	tk := time.NewTicker(interval)
	defer tk.Stop()
	for {
		select {
		case <-tk.C:
			c.mu.Lock()
			now := c.nowFn()
			for el := c.order.Back(); el != nil; {
				prev := el.Prev()
				e := el.Value.(*entry[K, V])
				if !e.exp.IsZero() && now.After(e.exp) {
					c.order.Remove(el)
					delete(c.items, e.key)
				}
				el = prev
			}
			c.mu.Unlock()
		case <-c.stop:
			return
		}
	}
}

func (c *Cache[K, V]) Set(k K, v V, ttl time.Duration) {
	c.mu.Lock()
	defer c.mu.Unlock()
	var exp time.Time
	if ttl > 0 {
		exp = c.nowFn().Add(ttl)
	}
	if el, ok := c.items[k]; ok {
		e := el.Value.(*entry[K, V])
		e.val = v
		e.exp = exp
		c.order.MoveToFront(el)
		return
	}
	if c.order.Len() >= c.cap && c.cap > 0 {
		oldest := c.order.Back()
		if oldest != nil {
			c.order.Remove(oldest)
			delete(c.items, oldest.Value.(*entry[K, V]).key)
		}
	}
	el := c.order.PushFront(&entry[K, V]{key: k, val: v, exp: exp})
	c.items[k] = el
}

func (c *Cache[K, V]) Get(k K) (V, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	var zero V
	el, ok := c.items[k]
	if !ok {
		return zero, false
	}
	e := el.Value.(*entry[K, V])
	if !e.exp.IsZero() && c.nowFn().After(e.exp) {
		c.order.Remove(el)
		delete(c.items, k)
		return zero, false
	}
	c.order.MoveToFront(el)
	return e.val, true
}

func (c *Cache[K, V]) Close() {
	c.once.Do(func() { close(c.stop) })
}
