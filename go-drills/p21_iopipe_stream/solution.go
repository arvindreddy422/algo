package p21

import (
	"bufio"
	"context"
	"encoding/json"
	"io"
)

type LogRow struct {
	Level string `json:"level"`
	Msg   string `json:"msg"`
}

func TransformErrorsOnly(ctx context.Context, r io.Reader, w io.Writer) error {
	pr, pw := io.Pipe()
	stop := context.AfterFunc(ctx, func() {
		_ = pr.CloseWithError(ctx.Err())
		_ = pw.CloseWithError(ctx.Err())
	})
	defer stop()

	errCh := make(chan error, 1)
	go func() {
		sc := bufio.NewScanner(r)
		sc.Buffer(make([]byte, 64*1024), 1<<20)
		for sc.Scan() {
			if ctx.Err() != nil {
				_ = pw.CloseWithError(ctx.Err())
				errCh <- ctx.Err()
				return
			}
			var row LogRow
			if err := json.Unmarshal(sc.Bytes(), &row); err != nil {
				_ = pw.CloseWithError(err)
				errCh <- err
				return
			}
			if row.Level != "error" {
				continue
			}
			b, _ := json.Marshal(row)
			b = append(b, '\n')
			if _, err := pw.Write(b); err != nil {
				errCh <- err
				return
			}
		}
		err := sc.Err()
		_ = pw.CloseWithError(err)
		errCh <- err
	}()

	_, copyErr := io.Copy(w, pr)
	prodErr := <-errCh
	if copyErr != nil {
		return copyErr
	}
	return prodErr
}
