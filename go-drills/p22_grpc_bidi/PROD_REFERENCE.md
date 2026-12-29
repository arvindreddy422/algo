# Production `grpc-go` + `bufconn` Wiring

```go
// In a real module with google.golang.org/grpc:
// 1. Server options with keepalive + stream limits:
srv := grpc.NewServer(
    grpc.KeepaliveEnforcementPolicy(keepalive.EnforcementPolicy{
        MinTime:             15 * time.Second,
        PermitWithoutStream: true,
    }),
    grpc.MaxConcurrentStreams(256),
)

// 2. Deterministic in-process wire testing with bufconn:
lis := bufconn.Listen(1024 * 1024)
go srv.Serve(lis)
conn, err := grpc.NewClient("passthrough:///bufnet",
    grpc.WithContextDialer(func(ctx context.Context, _ string) (net.Conn, error) {
        return lis.DialContext(ctx)
    }),
    grpc.WithTransportCredentials(insecure.NewCredentials()),
)
```
