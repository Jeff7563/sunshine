package database

import (
	"context"

	"github.com/redis/go-redis/v9"
)

// RedisClient โกบอลตัวแปรเก็บ Connection ของ Redis
var RedisClient *redis.Client

// ConnectRedis เริ่มการทำงานเชื่อมต่อ Redis แบบ Singleton Pattern
func ConnectRedis(redisURL string) error {
	options, err := redis.ParseURL(redisURL)
	if err != nil {
		return err
	}

	client := redis.NewClient(options)

	// ลอง Ping เพื่อเช็คการเชื่อมต่อ
	ctx := context.Background()
	if err := client.Ping(ctx).Err(); err != nil {
		return err
	}

	RedisClient = client
	return nil
}
