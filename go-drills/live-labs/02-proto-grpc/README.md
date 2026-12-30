# Live Lab 02 · Real `.proto` + `buf generate` + gRPC Streaming

## Step-by-Step Execution

```bash
cd go-drills/live-labs/02-proto-grpc

# 1. Install Go protobuf + gRPC plugins (ensure $(go env GOPATH)/bin is in PATH)
export PATH="$PATH:$(go env GOPATH)/bin"
make tools

# 2. Lint .proto and generate Go + gRPC stubs into ./gen/
make lint
make gen
ls -la gen/order/v1/

# 3. Download grpc + protobuf modules and run server (Terminal 1)
make tidy
make run-server

# 4. Run Go client (Terminal 2)
make run-client

# 5. Test via grpcurl (Server Reflection is enabled!)
grpcurl -plaintext 127.0.0.1:9090 list
grpcurl -plaintext -d '{"id":"ord-202","amount_cents":4200}' 127.0.0.1:9090 order.v1.OrderService/CreateOrder

# 6. Practice Schema Evolution (Break-It-On-Purpose Drill):
# Try changing `int64 amount_cents = 2;` to `string amount_cents = 2;` and run:
buf breaking --against '.git#branch=main'
```

## What to Observe & Learn
- `buf generate` outputs `order.pb.go` (messages) and `order_grpc.pb.go` (client/server interfaces).
- `WatchOrders` uses server streaming + `stream.Context().Done()` so cancelled clients clean up their subscriber channel immediately.
- `grpcSrv.GracefulStop()` waits for active unary/stream RPCs to finish cleanly on `SIGTERM`.
