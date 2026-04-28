package main

import (
	"log"
	"strings"
	"sunshine/config"
	"sunshine/database"
	"sunshine/middleware"
	"sunshine/routes"
	authservice "sunshine/services/auth"

	"github.com/gin-gonic/gin"
)

// maskRedisPassword ซ่อน password ใน Redis URL สำหรับ logging
func maskRedisPassword(url string) string {
	if strings.Contains(url, "@") {
		parts := strings.Split(url, "@")
		if len(parts) == 2 {
			prefix := strings.Split(parts[0], ":")
			if len(prefix) >= 3 {
				return prefix[0] + "://:****@" + parts[1]
			}
		}
	}
	return url
}

// ฟังก์ชันหลักของแอปพลิเคชัน - จุดเริ่มต้นของเซิร์ฟเวอร์ backend
// Port: 3008
// v1.0
func main() {
	// โหลดค่าคอนฟิกจากไฟล์ .env และตัวแปรแวดล้อม
	cfg := config.Load()

	// เชื่อมต่อกับฐานข้อมูล
	if err := database.Connect(cfg.DatabaseURL); err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	log.Println("Database connected successfully")

	// รัน AutoMigrate สำหรับ schema management
	if err := database.AutoMigrate(); err != nil {
		log.Fatalf("Failed to run AutoMigrate: %v", err)
	}

	// เชื่อมต่อ Redis ผ่าน Singleton Pattern เพื่อให้เซอร์วิสต่างๆ ใช้งานได้
	log.Printf("Connecting to Redis at: %s", maskRedisPassword(cfg.RedisURL))
	if err := database.ConnectRedis(cfg.RedisURL); err != nil {
		log.Fatalf("Failed to initialize Redis connection: %v", err)
	}
	log.Println("Redis connected successfully")

	// ตั้งค่า JWT service สำหรับการจัดการการยืนยันตัวตน session และ token
	jwtService, err := authservice.NewJWTService(cfg.JWTSecret)
	if err != nil {
		log.Fatalf("Failed to initialize JWT service: %v", err)
	}
	log.Println("JWT service initialized successfully")

	// ตั้งค่า Gin router สำหรับจัดการคำขอ HTTP
	r := gin.Default()
	if err := r.SetTrustedProxies(nil); err != nil {
		log.Fatalf("Failed to configure trusted proxies: %v", err)
	}

	// เพิ่ม CORS middleware สำหรับให้ frontend เรียก API ได้
	r.Use(middleware.CORSMiddleware())

	// endpoint สำหรับตรวจสอบสถานะเซิร์ฟเวอร์
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	routes.Regions(r, jwtService)

	// เริ่มต้นเซิร์ฟเวอร์ HTTP
	log.Printf("Starting HTTP/REST server on port %s", cfg.Port)
	log.Printf("REST API: http://localhost:%s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
