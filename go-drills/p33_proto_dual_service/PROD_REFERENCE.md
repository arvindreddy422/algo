# Protobuf Schema Evolution (`buf`) + Dual HTTP/gRPC

```protobuf
// proto/order/v1/order.proto
syntax = "proto3";
package order.v1;

message CreateOrderRequest {
  reserved 3;              // never reuse deleted tag!
  reserved "legacy_note";
  string id = 1;
  int64 amount_cents = 2;
  optional string promo_code = 4; // explicit presence tracking
}
```

```yaml
# buf.yaml
version: v2
breaking:
  use:
    - FILE
lint:
  use:
    - STANDARD
```
Run `buf breaking --against '.git#branch=main'` in CI to block wire-breaking `.proto` changes.
Serve HTTP JSON + gRPC on one Go port via `connectrpc.com/connect` or `grpc-gateway`.
