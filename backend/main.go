package main

import (
	"log"
	"sunshine/config"
	"sunshine/database"
	"sunshine/handlers"
	"sunshine/middleware"
	"sunshine/services"

	"github.com/gin-gonic/gin"
)

// ฟังก์ชันหลักของแอปพลิเคชัน - จุดเริ่มต้นของ backend server
func main() {
	// โหลดค่าคอนฟิกจากไฟล์ .env และตัวแปร environment
	cfg := config.Load()

	// เชื่อมต่อกับฐานข้อมูล MySQL
	if err := database.Connect(cfg.DatabaseURL); err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	// สร้าง schema ฐานข้อมูล (ถูกปิดใช้งาน - สร้างด้วยตนเองแทน)
	// if err := database.InitSchema(); err != nil {
	// 	log.Fatalf("Failed to initialize schema: %v", err)
	// }

	// ตั้งค่า JWT service สำหรับการจัดการ authentication
	jwtService := services.NewJWTService(cfg.JWTSecret)

	// ตั้งค่า Gin router สำหรับจัดการ HTTP requests
	r := gin.Default()

	// Endpoint สำหรับตรวจสอบสถานะ server
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// สร้าง handlers สำหรับ authentication และ account
	authHandler := handlers.NewAuthHandler(jwtService)
	accountHandler := handlers.NewAccountHandler()

	// Routes แบบ public (ไม่ต้อง login)
	auth := r.Group("/auth")
	{
		auth.POST("/register", authHandler.Register) // ลงทะเบียนผู้ใช้ใหม่
		auth.POST("/login", authHandler.Login)       // เข้าสู่ระบบ
		auth.POST("/refresh", authHandler.Refresh)   // ต่ออายุ token
	}

	// Routes ที่ต้องผ่าน authentication (ต้อง login)
	protected := r.Group("/")
	protected.Use(middleware.AuthMiddleware(jwtService))
	{
		protected.GET("/me", authHandler.Me)                          // ดูข้อมูลผู้ใช้ปัจจุบัน
		protected.GET("/auth/session", authHandler.Session)           // ดูข้อมูล session ปัจจุบัน
		protected.POST("/auth/logout", authHandler.Logout)            // ออกจากระบบ
		protected.GET("/accounts", accountHandler.GetAllAccounts)     // ดึงรายการ account ทั้งหมด
		protected.GET("/accounts/:id", accountHandler.GetAccountByID) // ดึงข้อมูล account ตาม ID
	}

	// เริ่มต้น HTTP server
	log.Printf("Server starting on port %s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
