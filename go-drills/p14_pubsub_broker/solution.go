package p14

import (
	"sync"
	"sync/atomic"
)

type subscriber struct {
	mu     sync.Mutex
	ch     chan []byte
	closed bool
}

type Broker struct {
	mu     sync.RWMutex
	subs   map[string]map[*subscriber]struct{}
	closed bool
	Dropped atomic.Int64
}

func NewBroker() *Broker {
	return &Broker{subs: make(map[string]map[*subscriber]struct{})}
}

func (b *Broker) Subscribe(topic string, buf int) (<-chan []byte, func()) {
	sub := &subscriber{ch: make(chan []byte, buf)}
	b.mu.Lock()
	if b.closed {
		b.mu.Unlock()
		close(sub.ch)
		return sub.ch, func() {}
	}
	if b.subs[topic] == nil {
		b.subs[topic] = make(map[*subscriber]struct{})
	}
	b.subs[topic][sub] = struct{}{}
	b.mu.Unlock()

	var once sync.Once
	unsub := func() {
		once.Do(func() {
			b.mu.Lock()
			if set := b.subs[topic]; set != nil {
				delete(set, sub)
			}
			b.mu.Unlock()

			sub.mu.Lock()
			if !sub.closed {
				sub.closed = true
				close(sub.ch)
			}
			sub.mu.Unlock()
		})
	}
	return sub.ch, unsub
}

func (b *Broker) Publish(topic string, payload []byte) {
	b.mu.RLock()
	defer b.mu.RUnlock()
	if b.closed {
		return
	}
	for sub := range b.subs[topic] {
		sub.mu.Lock()
		if !sub.closed {
			select {
			case sub.ch <- payload:
			default:
				b.Dropped.Add(1) // slow consumer isolated
			}
		}
		sub.mu.Unlock()
	}
}

func (b *Broker) Close() {
	b.mu.Lock()
	if b.closed {
		b.mu.Unlock()
		return
	}
	b.closed = true
	for _, set := range b.subs {
		for sub := range set {
			sub.mu.Lock()
			if !sub.closed {
				sub.closed = true
				close(sub.ch)
			}
			sub.mu.Unlock()
		}
	}
	b.subs = nil
	b.mu.Unlock()
}
