package main

import (
	"context"
	"io"
	"log/slog"
	"os"
	"time"

	orderv1 "example.com/livelabs/protogrpc/gen/order/v1"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

func main() {
	conn, err := grpc.NewClient("127.0.0.1:9090", grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		slog.Error("dial", "err", err)
		os.Exit(1)
	}
	defer conn.Close()

	c := orderv1.NewOrderServiceClient(conn)
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	// Start server-stream watcher
	stream, err := c.WatchOrders(ctx, &orderv1.WatchOrdersRequest{})
	if err != nil {
		slog.Error("watch", "err", err)
		os.Exit(1)
	}
	go func() {
		for {
			ev, err := stream.Recv()
			if err == io.EOF || err != nil {
				return
			}
			slog.Info("stream event", "event_id", ev.GetEventId(), "order_id", ev.GetOrder().GetId())
		}
	}()

	time.Sleep(100 * time.Millisecond)
	promo := "LAUNCH10"
	resp, err := c.CreateOrder(ctx, &orderv1.CreateOrderRequest{
		Id:          "ord-101",
		AmountCents: 2500,
		PromoCode:   &promo,
	})
	if err != nil {
		slog.Error("create", "err", err)
		os.Exit(1)
	}
	slog.Info("created order", "id", resp.GetOrder().GetId(), "cents", resp.GetOrder().GetAmountCents())
	time.Sleep(200 * time.Millisecond)
}
