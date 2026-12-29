package p26

import (
	"context"
	"sync"
	"time"
)

type Lease struct {
	HolderID    string
	Epoch       int64
	RenewedAt   time.Time
	TTL         time.Duration
}

type LeaseStore struct {
	mu    sync.Mutex
	lease Lease
	nowFn func() time.Time
}

func NewLeaseStore(nowFn func() time.Time) *LeaseStore {
	if nowFn == nil {
		nowFn = time.Now
	}
	return &LeaseStore{nowFn: nowFn}
}

func (s *LeaseStore) TryAcquireOrRenew(holder string, ttl time.Duration) (epoch int64, ok bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	now := s.nowFn()
	expired := s.lease.HolderID == "" || now.Sub(s.lease.RenewedAt) >= s.lease.TTL
	if s.lease.HolderID == holder {
		s.lease.RenewedAt = now
		s.lease.TTL = ttl
		return s.lease.Epoch, true
	}
	if expired {
		s.lease.Epoch++
		s.lease.HolderID = holder
		s.lease.RenewedAt = now
		s.lease.TTL = ttl
		return s.lease.Epoch, true
	}
	return 0, false
}

func (s *LeaseStore) Release(holder string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.lease.HolderID == holder {
		s.lease.HolderID = ""
	}
}

func RunLeaderElection(ctx context.Context, store *LeaseStore, id string, leaseTTL, retryPeriod time.Duration, onLead func(ctx context.Context, epoch int64)) {
	tk := time.NewTicker(retryPeriod)
	defer tk.Stop()
	for {
		if epoch, ok := store.TryAcquireOrRenew(id, leaseTTL); ok {
			leadCtx, cancelLead := context.WithCancel(ctx)
			done := make(chan struct{})
			go func() {
				defer close(done)
				onLead(leadCtx, epoch)
			}()
			for {
				select {
				case <-ctx.Done():
					cancelLead()
					<-done
					store.Release(id)
					return
				case <-tk.C:
					if _, stillOK := store.TryAcquireOrRenew(id, leaseTTL); !stillOK {
						cancelLead()
						<-done
						goto waitNext
					}
				}
			}
		}
	waitNext:
		select {
		case <-ctx.Done():
			return
		case <-tk.C:
		}
	}
}
