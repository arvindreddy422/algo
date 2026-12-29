package p29

import "testing"

func TestFormatParity(t *testing.T) {
	if FormatSlow("org/acme", 200, 14) != FormatFast("org/acme", 200, 14) {
		t.Fatalf("mismatch: %q vs %q", FormatSlow("org/acme", 200, 14), FormatFast("org/acme", 200, 14))
	}
}

func BenchmarkFormatSlow(b *testing.B) {
	b.ReportAllocs()
	for b.Loop() {
		_ = FormatSlow("org/acme", 200, 14)
	}
}

func BenchmarkFormatFast(b *testing.B) {
	b.ReportAllocs()
	for b.Loop() {
		_ = FormatFast("org/acme", 200, 14)
	}
}
