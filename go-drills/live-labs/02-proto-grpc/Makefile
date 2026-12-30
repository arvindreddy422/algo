.PHONY: tools lint gen tidy run-server run-client

tools:
	go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
	go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest
	@echo "Also install buf CLI: https://buf.build/docs/installation (or brew install bufbuild/buf/buf)"

lint:
	buf lint

gen:
	buf generate

tidy:
	go mod tidy

run-server:
	go run -race ./cmd/server

run-client:
	go run -race ./cmd/client
