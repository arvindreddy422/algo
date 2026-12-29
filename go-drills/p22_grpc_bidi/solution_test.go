package p22

import (
	"context"
	"io"
	"sync"
	"sync/atomic"
	"testing"
)

type fakeStream struct {
	ctx     context.Context
	in      chan Frame
	sendMu  sync.Mutex // detects illegal concurrent Send calls
	sending atomic.Int32
	sent    []Frame
}

func (s *fakeStream) Context() context.Context { return s.ctx }
func (s *fakeStream) Recv() (Frame, error) {
	f, ok := <-s.in
	if !ok {
		return Frame{}, io.EOF
	}
	return f, nil
}
func (s *fakeStream) Send(f Frame) error {
	if s.sending.Add(1) != 1 {
		panic("concurrent Send detected")
	}
	defer s.sending.Add(-1)
	s.sendMu.Lock()
	s.sent = append(s.sent, f)
	s.sendMu.Unlock()
	return nil
}

func TestServeBidi_SingleSenderAndHalfClose(t *testing.T) {
	st := &fakeStream{ctx: context.Background(), in: make(chan Frame, 4)}
	st.in <- Frame{ID: "1"}
	st.in <- Frame{ID: "2"}
	close(st.in)

	err := ServeBidi(st, 3, 2, func(ctx context.Context, f Frame) (Frame, error) {
		return Frame{ID: "ack-" + f.ID}, nil
	})
	if err != nil {
		t.Fatal(err)
	}
	if len(st.sent) != 2 {
		t.Fatalf("expected 2 acks, got %d", len(st.sent))
	}
}
