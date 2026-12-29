package p20

import (
	"fmt"
	"net/http"
	"sync"
	"sync/atomic"
)

type client struct {
	ch     chan string
	closed atomic.Bool
}

type SSEHub struct {
	mu      sync.RWMutex
	clients map[string]map[*client]struct{}
	Evicted atomic.Int64
}

func NewSSEHub() *SSEHub {
	return &SSEHub{clients: make(map[string]map[*client]struct{})}
}

func (h *SSEHub) Publish(topic, data string) {
	h.mu.RLock()
	set := h.clients[topic]
	snapshot := make([]*client, 0, len(set))
	for c := range set {
		snapshot = append(snapshot, c)
	}
	h.mu.RUnlock()

	for _, c := range snapshot {
		if c.closed.Load() {
			continue
		}
		select {
		case c.ch <- data:
		default:
			if c.closed.CompareAndSwap(false, true) {
				close(c.ch)
				h.Evicted.Add(1)
			}
		}
	}
}

func (h *SSEHub) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	topic := r.URL.Query().Get("topic")
	if topic == "" {
		topic = "default"
	}
	c := &client{ch: make(chan string, 4)}
	h.mu.Lock()
	if h.clients[topic] == nil {
		h.clients[topic] = make(map[*client]struct{})
	}
	h.clients[topic][c] = struct{}{}
	h.mu.Unlock()

	defer func() {
		h.mu.Lock()
		delete(h.clients[topic], c)
		h.mu.Unlock()
		if c.closed.CompareAndSwap(false, true) {
			close(c.ch)
		}
	}()

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	rc := http.NewResponseController(w)
	_ = rc.Flush()

	for {
		select {
		case <-r.Context().Done():
			return
		case msg, ok := <-c.ch:
			if !ok {
				return
			}
			_, _ = fmt.Fprintf(w, "data: %s\n\n", msg)
			_ = rc.Flush()
		}
	}
}
