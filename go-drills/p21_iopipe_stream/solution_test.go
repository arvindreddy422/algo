package p21

import (
	"bytes"
	"context"
	"strings"
	"testing"
)

func TestTransformErrorsOnly(t *testing.T) {
	in := "{\"level\":\"info\",\"msg\":\"ok\"}\n{\"level\":\"error\",\"msg\":\"db down\"}\n"
	var out bytes.Buffer
	if err := TransformErrorsOnly(context.Background(), strings.NewReader(in), &out); err != nil {
		t.Fatal(err)
	}
	want := "{\"level\":\"error\",\"msg\":\"db down\"}\n"
	if out.String() != want {
		t.Fatalf("got %q, want %q", out.String(), want)
	}
}
