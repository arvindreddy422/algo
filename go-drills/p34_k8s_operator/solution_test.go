package p34

import "testing"

func TestOperator_GenerationPredicateAndFinalizer(t *testing.T) {
	op := NewOperator()
	op.ApplySpec("api", "v1")
	op.Reconcile("api")

	obj, ok := op.Get("api")
	if !ok || obj.ObservedGeneration != 1 || obj.DeployedImage != "v1" {
		t.Fatalf("unexpected converged object: %+v", obj)
	}

	// Repeated status-only reconcile is idempotent & does not redeploy
	op.Reconcile("api")
	obj, _ = op.Get("api")
	if obj.ObservedGeneration != 1 {
		t.Fatalf("expected generation unchanged at 1, got %d", obj.ObservedGeneration)
	}

	// Spec change increments Generation -> converges to v2
	op.ApplySpec("api", "v2")
	op.Reconcile("api")
	obj, _ = op.Get("api")
	if obj.ObservedGeneration != 2 || obj.DeployedImage != "v2" {
		t.Fatalf("expected v2 at gen 2, got %+v", obj)
	}

	// Delete runs finalizer cleanup exactly once before removing object
	op.MarkDeleting("api")
	op.Reconcile("api")
	if op.ExternalCleanups != 1 {
		t.Fatalf("expected 1 cleanup, got %d", op.ExternalCleanups)
	}
	if _, ok := op.Get("api"); ok {
		t.Fatal("expected object deleted after finalizer removal")
	}
}
