package main

import (
	"log"
	"sunshine/config"
	"sunshine/database"
	"sunshine/middleware"
	"sunshine/routes"
	"sunshine/services"

	"github.com/gin-gonic/gin"
)

// ฟังก์ชันหลักของแอปพลิเคชัน - จุดเริ่มต้นของเซิร์ฟเวอร์ backend
// Port: 3008
// v1.0
func main() {
	// โหลดค่าคอนฟิกจากไฟล์ .env และตัวแปรแวดล้อม
	cfg := config.Load()

	// เชื่อมต่อกับฐานข้อมูล
	log.Printf("[DEBUG] Main: Connecting to database: %s", cfg.DatabaseURL)
	if err := database.Connect(cfg.DatabaseURL); err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	log.Println("Database connected successfully")

	// รัน AutoMigrate สำหรับ schema management
	if err := database.AutoMigrate(); err != nil {
		log.Fatalf("Failed to run AutoMigrate: %v", err)
	}

	// เชื่อมต่อฐานข้อมูลบัญชีผู้ใช้เพิ่มเติม (MySQL เดิมสำหรับ auth/login)
	if cfg.AccountDatabaseURL != "" {
		log.Printf("[DEBUG] Main: Connecting to account database: %s", cfg.AccountDatabaseURL)
		if err := database.ConnectAccount(cfg.AccountDatabaseURL); err != nil {
			log.Fatalf("Failed to connect to account database: %v", err)
		}
		log.Println("Account/auth database is using the dedicated MySQL connection")
	} else {
		log.Println("ACCOUNT_DATABASE_URL is empty, account/auth will fallback to the main database")
	}

	// ตั้งค่า JWT service สำหรับการจัดการการยืนยันตัวตน session และ token
	log.Printf("[DEBUG] Main: Initializing JWT service with Redis: %s", cfg.RedisURL)
	jwtService, err := services.NewJWTService(cfg.JWTSecret, cfg.RedisURL)
	if err != nil {
		log.Fatalf("Failed to initialize JWT service: %v", err)
	}

	// ตั้งค่า Gin router สำหรับจัดการคำขอ HTTP
	r := gin.Default()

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
