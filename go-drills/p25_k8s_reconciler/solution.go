package p25

import (
	"context"
	"errors"
	"slices"
	"sync"
)

var (
	ErrNotFound = errors.New("not found")
	ErrConflict = errors.New("resourceVersion conflict")
)

type Resource struct {
	Key             string
	DesiredReplicas int
	ActualReplicas  int
	ResourceVersion int64
	Deleting        bool
	Finalizers      []string
}

type Store struct {
	mu    sync.Mutex
	items map[string]Resource
}

func NewStore() *Store { return &Store{items: make(map[string]Resource)} }

func (s *Store) Get(key string) (Resource, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	r, ok := s.items[key]
	if !ok {
		return Resource{}, ErrNotFound
	}
	return r, nil
}

func (s *Store) Upsert(r Resource, expectedRV int64) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	curr, exists := s.items[r.Key]
	if exists && expectedRV != 0 && curr.ResourceVersion != expectedRV {
		return ErrConflict
	}
	r.ResourceVersion = curr.ResourceVersion + 1
	if r.Deleting && len(r.Finalizers) == 0 {
		delete(s.items, r.Key)
		return nil
	}
	s.items[r.Key] = r
	return nil
}

// Workqueue deduplicates keys and guarantees 1 worker processes a key at a time.
type Workqueue struct {
	mu         sync.Mutex
	cond       *sync.Cond
	queue      []string
	dirty      map[string]bool
	processing map[string]bool
	shutting   bool
}

func NewWorkqueue() *Workqueue {
	w := &Workqueue{dirty: make(map[string]bool), processing: make(map[string]bool)}
	w.cond = sync.NewCond(&w.mu)
	return w
}

func (w *Workqueue) Add(key string) {
	w.mu.Lock()
	defer w.mu.Unlock()
	if w.shutting {
		return
	}
	w.dirty[key] = true
	if !w.processing[key] && !slices.Contains(w.queue, key) {
		w.queue = append(w.queue, key)
		w.cond.Signal()
	}
}

func (w *Workqueue) Get() (string, bool) {
	w.mu.Lock()
	defer w.mu.Unlock()
	for len(w.queue) == 0 && !w.shutting {
		w.cond.Wait()
	}
	if len(w.queue) == 0 {
		return "", true
	}
	k := w.queue[0]
	w.queue = w.queue[1:]
	w.processing[k] = true
	delete(w.dirty, k)
	return k, false
}

func (w *Workqueue) Done(key string) {
	w.mu.Lock()
	defer w.mu.Unlock()
	delete(w.processing, key)
	if w.dirty[key] && !w.shutting {
		w.queue = append(w.queue, key)
		w.cond.Signal()
	}
}

func (w *Workqueue) Shutdown() {
	w.mu.Lock()
	w.shutting = true
	w.cond.Broadcast()
	w.mu.Unlock()
}

func Reconcile(ctx context.Context, st *Store, key string, onCleanup func(string)) (requeue bool, err error) {
	res, err := st.Get(key)
	if errors.Is(err, ErrNotFound) {
		return false, nil
	}
	if err != nil {
		return true, err
	}
	const fin = "finalizer.example.com/cleanup"
	if res.Deleting {
		if slices.Contains(res.Finalizers, fin) {
			if onCleanup != nil {
				onCleanup(key)
			}
			res.Finalizers = slices.DeleteFunc(res.Finalizers, func(s string) bool { return s == fin })
			if err := st.Upsert(res, res.ResourceVersion); err != nil {
				return true, err
			}
		}
		return false, nil
	}
	if !slices.Contains(res.Finalizers, fin) {
		res.Finalizers = append(res.Finalizers, fin)
		if err := st.Upsert(res, res.ResourceVersion); err != nil {
			return true, err
		}
		return true, nil
	}
	if res.ActualReplicas != res.DesiredReplicas {
		res.ActualReplicas = res.DesiredReplicas
		if err := st.Upsert(res, res.ResourceVersion); err != nil {
			return true, err
		}
	}
	return false, nil
}
