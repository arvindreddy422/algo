# Production `go-redis/v9` Lua Token Bucket

```go
var tokenBucketScript = redis.NewScript(`
local key = KEYS[1]
local rate, burst, now = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local data = redis.call("HMGET", key, "tokens", "ts")
local tokens = tonumber(data[1]) or burst
local ts = tonumber(data[2]) or now
tokens = math.min(burst, tokens + math.max(0, now - ts) * rate)
if tokens < 1 then
    redis.call("HMSET", key, "tokens", tokens, "ts", now)
    redis.call("PEXPIRE", key, math.ceil((burst / rate) * 1000))
    return 0
end
redis.call("HMSET", key, "tokens", tokens - 1, "ts", now)
redis.call("PEXPIRE", key, math.ceil((burst / rate) * 1000))
return 1
`)

// Executes via EVALSHA with automatic EVAL fallback on NOSCRIPT:
res, err := tokenBucketScript.Run(ctx, rdb, []string{"rl:" + tenant}, rate, burst, float64(now.UnixMicro())/1e6).Int()
```
