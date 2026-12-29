package w02

import (
	"errors"
	"os"
	"path/filepath"
	"testing"
)

func TestTypedNilTrap(t *testing.T) {
	if err := TypedNilBug(false); err == nil {
		t.Fatal("expected TypedNilBug(false) to be non-nil interface")
	}
	if err := TypedNilFixed(false); err != nil {
		t.Fatalf("expected nil, got %v", err)
	}
}

func TestWrapAndIs(t *testing.T) {
	_, err := LoadConfig(filepath.Join(t.TempDir(), "missing.json"))
	if !errors.Is(err, ErrConfigMissing) {
		t.Fatalf("expected ErrConfigMissing, got %v", err)
	}
	var pe *os.PathError
	if !errors.As(err, &pe) {
		t.Fatalf("expected *os.PathError in chain, got %v", err)
	}
}
