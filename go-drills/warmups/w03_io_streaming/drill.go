package w03

import (
	"bufio"
	"encoding/json"
	"io"
)

type Event struct {
	ID   string `json:"id"`
	Kind string `json:"kind"`
}

func StreamNDJSON(r io.Reader, maxTotalBytes int64, maxLineBytes int, fn func(Event) error) error {
	sc := bufio.NewScanner(io.LimitReader(r, maxTotalBytes))
	buf := make([]byte, min(64*1024, maxLineBytes))
	sc.Buffer(buf, maxLineBytes)
	for sc.Scan() {
		line := sc.Bytes()
		if len(line) == 0 {
			continue
		}
		var ev Event
		if err := json.Unmarshal(line, &ev); err != nil {
			return err
		}
		if err := fn(ev); err != nil {
			return err
		}
	}
	return sc.Err()
}
