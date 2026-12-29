package p29

import (
	"bytes"
	"fmt"
	"strconv"
	"strings"
	"sync"
)

var bufPool = sync.Pool{
	New: func() any {
		return bytes.NewBuffer(make([]byte, 0, 256))
	},
}

func FormatSlow(tenant string, code int, latencyMs int64) string {
	parts := strings.Split(tenant, "/")
	return fmt.Sprintf("tenant=%s code=%d ms=%d", parts[len(parts)-1], code, latencyMs)
}

func FormatFast(tenant string, code int, latencyMs int64) string {
	if _, after, ok := strings.Cut(tenant, "/"); ok {
		tenant = after
	}
	b := bufPool.Get().(*bytes.Buffer)
	b.Reset()
	b.WriteString("tenant=")
	b.WriteString(tenant)
	b.WriteString(" code=")
	buf := strconv.AppendInt(b.AvailableBuffer(), int64(code), 10)
	b.Write(buf)
	b.WriteString(" ms=")
	buf = strconv.AppendInt(b.AvailableBuffer(), latencyMs, 10)
	b.Write(buf)
	out := b.String()
	if b.Cap() <= 64<<10 {
		bufPool.Put(b)
	}
	return out
}
