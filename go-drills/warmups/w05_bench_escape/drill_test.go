package w05

import (
	"slices"
	"testing"
)

func TestConcatParity(t *testing.T) {
	parts := slices.Repeat([]string{"go-"}, 32)
	if ConcatSlow(parts) != ConcatBuilder(parts) {
		t.Fatal("mismatch")
	}
}

func BenchmarkConcatSlow(b *testing.B) {
	parts := slices.Repeat([]string{"go-"}, 32)
	b.ReportAllocs()
	for b.Loop() {
		_ = ConcatSlow(parts)
	}
}

func BenchmarkConcatBuilder(b *testing.B) {
	parts := slices.Repeat([]string{"go-"}, 32)
	b.ReportAllocs()
	for b.Loop() {
		_ = ConcatBuilder(parts)
	}
}
