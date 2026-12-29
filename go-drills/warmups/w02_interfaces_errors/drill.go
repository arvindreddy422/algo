package w02

import (
	"errors"
	"fmt"
	"io/fs"
	"os"
)

var ErrConfigMissing = errors.New("config missing")

type CustomErr struct{ msg string }

func (e *CustomErr) Error() string { return e.msg }

func TypedNilBug(fail bool) error {
	var e *CustomErr
	if fail {
		return &CustomErr{msg: "boom"}
	}
	return e // BUG: non-nil interface (*CustomErr, nil)!
}

func TypedNilFixed(fail bool) error {
	if fail {
		return &CustomErr{msg: "boom"}
	}
	return nil // both (type, value) are nil
}

func LoadConfig(path string) ([]byte, error) {
	f, err := os.Open(path)
	if err != nil {
		if errors.Is(err, fs.ErrNotExist) {
			return nil, fmt.Errorf("load %s: %w (%w)", path, ErrConfigMissing, err)
		}
		return nil, fmt.Errorf("load %s: %w", path, err)
	}
	defer f.Close()
	info, err := f.Stat()
	if err != nil {
		return nil, err
	}
	buf := make([]byte, info.Size())
	_, err = f.Read(buf)
	return buf, err
}
