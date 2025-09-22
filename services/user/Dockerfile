FROM golang:1.24-alpine AS build

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN go build -o user-service .

FROM alpine:latest
WORKDIR /root/
COPY --from=build /app/user-service .
EXPOSE 8081
CMD ["./user-service"]
