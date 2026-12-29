package p10

import (
	"context"
	"errors"
	"sync/atomic"
	"testing"
)

func TestTaskQueue_RetryAndDLQ(t *testing.T) {
	q := NewQueue(context.Background(), 3, 16)
	var flakyCalls atomic.Int32
	q.Register("email", func(ctx context.Context, task Task) error {
		if task.ID == "flaky" && flakyCalls.Add(1) < 2 {
			return errors.New("temp error")
		}
		if task.ID == "poison" {
			return errors.New("permanent")
		}
		return nil
	})

	_ = q.Enqueue(context.Background(), Task{ID: "flaky", Type: "email", MaxRetries: 2})
	_ = q.Enqueue(context.Background(), Task{ID: "flaky", Type: "email", MaxRetries: 2}) // deduped
	_ = q.Enqueue(context.Background(), Task{ID: "poison", Type: "email", MaxRetries: 1})
	q.Shutdown()

	if q.Processed.Load() != 1 || q.Retried.Load() != 2 {
		t.Fatalf("processed=%d retried=%d", q.Processed.Load(), q.Retried.Load())
	}
	dlq := q.DLQ()
	if len(dlq) != 1 || dlq[0].Task.ID != "poison" {
		t.Fatalf("unexpected dlq: %+v", dlq)
	}
}
