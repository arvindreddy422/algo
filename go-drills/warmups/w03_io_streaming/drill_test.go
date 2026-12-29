package w03

import (
	"bufio"
	"errors"
	"strings"
	"testing"
)

func TestStreamNDJSON(t *testing.T) {
	input := "{\"id\":\"1\",\"kind\":\"ok\"}\n{\"id\":\"2\",\"kind\":\"ok\"}\n"
	var got []Event
	err := StreamNDJSON(strings.NewReader(input), 1<<20, 4096, func(e Event) error {
		got = append(got, e)
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
	if len(got) != 2 || got[1].ID != "2" {
		t.Fatalf("unexpected events: %+v", got)
	}
}

func TestStreamNDJSONRejectsOversizedLine(t *testing.T) {
	long := "{\"id\":\"" + strings.Repeat("a", 200) + "\"}\n"
	err := StreamNDJSON(strings.NewReader(long), 1<<20, 64, func(Event) error { return nil })
	if !errors.Is(err, bufio.ErrTooLong) {
		t.Fatalf("expected bufio.ErrTooLong, got %v", err)
	}
}
