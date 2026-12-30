package main

import (
	"context"
	"fmt"
	"log/slog"
	"net"
	"os"
	"os/signal"
	"sync"
	"syscall"
	"time"

	orderv1 "example.com/livelabs/protogrpc/gen/order/v1"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/reflection"
	"google.golang.org/grpc/status"
)

type server struct {
	orderv1.UnimplementedOrderServiceServer
	mu     sync.RWMutex
	orders map[string]*orderv1.Order
	subs   map[chan *orderv1.OrderEvent]struct{}
}

func newServer() *server {
	return &server{
		orders: make(map[string]*orderv1.Order),
		subs:   make(map[chan *orderv1.OrderEvent]struct{}),
	}
}

func (s *server) CreateOrder(ctx context.Context, req *orderv1.CreateOrderRequest) (*orderv1.CreateOrderResponse, error) {
	if req.GetId() == "" || req.GetAmountCents() <= 0 {
		return nil, status.Error(codes.InvalidArgument, "id and positive amount_cents required")
	}
	ord := &orderv1.Order{Id: req.GetId(), AmountCents: req.GetAmountCents(), Status: "created"}

	s.mu.Lock()
	if _, exists := s.orders[ord.Id]; exists {
		s.mu.Unlock()
		return nil, status.Error(codes.AlreadyExists, "order exists")
	}
	s.orders[ord.Id] = ord
	ev := &orderv1.OrderEvent{EventId: fmt.Sprintf("ev-%d", time.Now().UnixNano()), Order: ord}
	for ch := range s.subs {
		select {
		case ch <- ev:
		default:
		}
	}
	s.mu.Unlock()

	return &orderv1.CreateOrderResponse{Order: ord}, nil
}

func (s *server) GetOrder(ctx context.Context, req *orderv1.GetOrderRequest) (*orderv1.GetOrderResponse, error) {
	s.mu.RLock()
	ord, ok := s.orders[req.GetId()]
	s.mu.RUnlock()
	if !ok {
		return nil, status.Error(codes.NotFound, "order not found")
	}
	return &orderv1.GetOrderResponse{Order: ord}, nil
}

func (s *server) WatchOrders(req *orderv1.WatchOrdersRequest, stream orderv1.OrderService_WatchOrdersServer) error {
	ch := make(chan *orderv1.OrderEvent, 8)
	s.mu.Lock()
	s.subs[ch] = struct{}{}
	s.mu.Unlock()
	defer func() {
		s.mu.Lock()
		delete(s.subs, ch)
		s.mu.Unlock()
	}()

	for {
		select {
		case <-stream.Context().Done():
			return stream.Context().Err()
		case ev := <-ch:
			if req.GetFilterStatus() != "" && ev.GetOrder().GetStatus() != req.GetFilterStatus() {
				continue
			}
			if err := stream.Send(ev); err != nil {
				return err
			}
		}
	}
}

func main() {
	lis, err := net.Listen("tcp", ":9090")
	if err != nil {
		slog.Error("listen", "err", err)
		os.Exit(1)
	}
	grpcSrv := grpc.NewServer()
	orderv1.RegisterOrderServiceServer(grpcSrv, newServer())
	reflection.Register(grpcSrv) // enables grpcurl discovery

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	go func() {
		<-ctx.Done()
		slog.Info("graceful stop initiated")
		grpcSrv.GracefulStop()
	}()

	slog.Info("gRPC server listening", "addr", ":9090")
	if err := grpcSrv.Serve(lis); err != nil {
		slog.Error("serve", "err", err)
	}
}
