package p25

import (
	"context"
	"errors"
	"sync/atomic"
	"testing"
)

func TestWorkqueueAndReconcile_FinalizerAndConflict(t *testing.T) {
	wq := NewWorkqueue()
	wq.Add("default/app")
	wq.Add("default/app") // deduped

	k, shut := wq.Get()
	if shut || k != "default/app" {
		t.Fatalf("got (%q, %v)", k, shut)
	}
	wq.Add("default/app") // queued again once Done runs
	wq.Done(k)
	k2, _ := wq.Get()
	if k2 != "default/app" {
		t.Fatalf("expected requeue after Done, got %q", k2)
	}
	wq.Done(k2)
	wq.Shutdown()

	st := NewStore()
	_ = st.Upsert(Resource{Key: "default/app", DesiredReplicas: 3}, 0)

	var cleanups atomic.Int32
	for range 3 {
		_, err := Reconcile(context.Background(), st, "default/app", func(string) { cleanups.Add(1) })
		if err != nil {
			t.Fatal(err)
		}
	}
	r, _ := st.Get("default/app")
	if r.ActualReplicas != 3 || len(r.Finalizers) != 1 {
		t.Fatalf("unexpected converged state: %+v", r)
	}

	// Mark deleting -> cleanup runs once and removes resource
	r.Deleting = true
	_ = st.Upsert(r, r.ResourceVersion)
	_, _ = Reconcile(context.Background(), st, "default/app", func(string) { cleanups.Add(1) })
	if cleanups.Load() != 1 {
		t.Fatalf("expected 1 cleanup, got %d", cleanups.Load())
	}
	if _, err := st.Get("default/app"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("expected deleted, got %v", err)
	}
}
