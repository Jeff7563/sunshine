package main

import (
	"log"
	"sunshine/config"
	"sunshine/database"
	accountentities "sunshine/entities/accounts"
	insuranceentities "sunshine/entities/insurance"
	motorcyclesentities "sunshine/entities/motorcycles"
	productentities "sunshine/entities/product"
	sellentities "sunshine/entities/sell"
	"sunshine/handlers"
	"sunshine/middleware"
	"sunshine/services"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

// ฟังก์ชันหลักของแอปพลิเคชัน - จุดเริ่มต้นของ backend server
func main() {
	// โหลดค่าคอนฟิกจากไฟล์ .env และตัวแปร environment
	cfg := config.Load()

	// เชื่อมต่อกับฐานข้อมูล
	if err := database.Connect(cfg.DatabaseURL); err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	// สร้างตารางบน PostgreSQL ด้วย GORM AutoMigrate
	if err := database.GetDB().AutoMigrate(
		// Account & Auth
		&accountentities.Account{},
		// Menu & Permissions (2 ตาราง)
		&accountentities.Menu{},
		&accountentities.UserMenu{},
		// Business Tables
		&insuranceentities.InsuranceCompanys{},
		&insuranceentities.InsuranceTypes{},
		&insuranceentities.Insurances{},
		&motorcyclesentities.MotorcyclesBrand{},
		&motorcyclesentities.MotorcyclesColer{},
		&motorcyclesentities.MotorcyclesModel{},
		&motorcyclesentities.MotorcyclesTypes{},
		&motorcyclesentities.MotorcyclesGrade{},
		&motorcyclesentities.Motorcycles{},
		&productentities.ProductsType{},
		&sellentities.Sell{},
	); err != nil {
		log.Fatalf("Failed to migrate PostgreSQL tables: %v", err)
	}

	log.Println("✅ PostgreSQL tables migrated successfully (Account + Menus + Permissions + Business)")

	// เชื่อมต่อฐานข้อมูล account/auth เพิ่มเติม (ถ้ากำหนด)
	if cfg.AccountDatabaseURL != "" {
		if err := database.ConnectAccount(cfg.AccountDatabaseURL); err != nil {
			log.Fatalf("Failed to connect to account database: %v", err)
		}
	}

	// ตั้งค่า JWT service สำหรับการจัดการ authentication
	jwtService := services.NewJWTService(cfg.JWTSecret)

	// ตั้งค่า Gin router สำหรับจัดการ HTTP requests
	r := gin.Default()

	// เพิ่ม CORS middleware สำหรับให้ frontend เรียก API ได้
	r.Use(middleware.CORSMiddleware())

	// เพิ่ม Prometheus middleware สำหรับ metrics
	r.Use(middleware.PrometheusMiddleware())

	// Prometheus metrics endpoint
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// Endpoint สำหรับตรวจสอบสถานะ server
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// Background task: อัพเดท database metrics ทุก 30 วินาที
	go func() {
		ticker := time.NewTicker(30 * time.Second)
		defer ticker.Stop()
		for range ticker.C {
			db := database.GetDB()
			if sqlDB, err := db.DB(); err == nil {
				stats := sqlDB.Stats()
				middleware.UpdateDatabaseMetrics(
					stats.OpenConnections,
					stats.InUse,
					stats.Idle,
				)
			}
		}
	}()

	// สร้าง handlers สำหรับ authentication และ account
	authHandler := handlers.NewAuthHandler(jwtService)
	accountHandler := handlers.NewAccountHandler()
	menuHandler := handlers.NewMenuHandler()

	// ========================================
	// REST API Routes
	// ========================================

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

		// User Menus
		protected.GET("/menus/me", menuHandler.GetMyMenus)                 // ดึงเมนูที่ผู้ใช้เข้าถึงได้
		protected.GET("/menus/check/:code", menuHandler.CheckMyMenuAccess) // เช็คสิทธิ์เมนู
		protected.POST("/menus/seed", menuHandler.SeedDefaultData)         // Seed เมนู + กำหนดสิทธิ์เต็ม
	}

	// Permissions Management (Admin only)
	perms := protected.Group("/permissions")
	// perms.Use(middleware.RequireMenuPermissionAdmin()) // TODO: เปิดใช้เมื่อต้องการ
	{
		// Menus Management
		perms.GET("/menus", menuHandler.GetAllMenus)
		perms.POST("/menus", menuHandler.CreateMenu)
		perms.PUT("/menus/:id", menuHandler.UpdateMenu)
		perms.DELETE("/menus/:id", menuHandler.DeleteMenu)

		// Users & Permissions
		perms.GET("/users", menuHandler.GetAllUsers)                     // ดึงรายชื่อ users ทั้งหมด
		perms.GET("/users/:username", menuHandler.GetUserPermissions)    // ดึงสิทธิ์ของ user
		perms.POST("/users/permissions", menuHandler.SetUserPermissions) // กำหนดสิทธิ์ให้ user (bulk)
	}

	// เริ่มต้น HTTP server
	log.Printf("Starting HTTP/REST server on port %s", cfg.Port)
	log.Printf("REST API: http://localhost:%s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
