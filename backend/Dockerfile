FROM golang:1.23-alpine AS builder

WORKDIR /app

# Install dependencies
COPY go.mod go.sum ./
RUN go mod download

# Copy source code
COPY . .

# Build
RUN go build -o sunshine .

# Final stage
FROM alpine:latest

RUN apk --no-cache add ca-certificates

WORKDIR /root/

# Copy binary and .env
COPY --from=builder /app/sunshine .
COPY --from=builder /app/.env .

EXPOSE 3000

CMD ["./sunshine"]
