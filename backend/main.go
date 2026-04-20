package main

import (
	"log"
	"sunshine/config"
	"sunshine/database"
	accountentities "sunshine/entities/accounts"
	insuranceentities "sunshine/entities/insurance"
	motorcyclesentities "sunshine/entities/motorcycles"
	premiumsentities "sunshine/entities/premiums"
	productentities "sunshine/entities/product"
	sellentities "sunshine/entities/sell"
	stockentities "sunshine/entities/stock"
	"sunshine/middleware"
	"sunshine/routes"
	"sunshine/services"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

// updateMenuLevels อัปเดตค่า menu_level สำหรับเมนูที่มีอยู่แล้ว
func updateMenuLevels() {
	db := database.GetDB()
	
	// Update menu_level = 1 สำหรับเมนูหลัก (parent_id is null)
	result := db.Exec("UPDATE mn_menus SET menu_level = 1 WHERE parent_id IS NULL AND menu_level != 1")
	if result.Error != nil {
		log.Printf("Warning: Failed to update menu_level for top-level menus: %v", result.Error)
	} else if result.RowsAffected > 0 {
		log.Printf("Updated menu_level = 1 for %d top-level menus", result.RowsAffected)
	}
	
	// Update menu_level = 2 สำหรับเมนูย่อย (parent_id is not null)
	result = db.Exec("UPDATE mn_menus SET menu_level = 2 WHERE parent_id IS NOT NULL AND menu_level != 2")
	if result.Error != nil {
		log.Printf("Warning: Failed to update menu_level for sub-menus: %v", result.Error)
	} else if result.RowsAffected > 0 {
		log.Printf("Updated menu_level = 2 for %d sub-menus", result.RowsAffected)
	}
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

	// สร้างตารางบน PostgreSQL ด้วย GORM AutoMigrate
	if err := database.GetDB().AutoMigrate(
		// ตารางเมนูและสิทธิ์ (2 ตาราง)
		&accountentities.Menu{},
		&accountentities.UserMenu{},
		// ตารางข้อมูลธุรกิจ
		&insuranceentities.InsuranceCompanys{},
		&insuranceentities.InsuranceTypes{},
		&insuranceentities.Insurances{},
		&motorcyclesentities.MotorcyclesBrand{},
		&motorcyclesentities.MotorcyclesColer{},
		&motorcyclesentities.MotorcyclesModel{},
		&motorcyclesentities.MotorcyclesTypes{},
		&motorcyclesentities.MotorcyclesGrade{},
		&motorcyclesentities.Motorcycles{},
		&premiumsentities.Premiums{},
		&productentities.ProductsType{},
		&sellentities.Sell{},
	); err != nil {
		log.Fatalf("Failed to migrate PostgreSQL tables: %v", err)
	}

	if err := database.GetDB().AutoMigrate(&stockentities.Branch{}); err != nil {
		log.Fatalf("Failed to migrate stock branches table: %v", err)
	}

	if err := database.GetDB().AutoMigrate(&stockentities.Warehouse{}); err != nil {
		log.Fatalf("Failed to migrate stock warehouses table: %v", err)
	}

	if err := database.GetDB().AutoMigrate(&stockentities.StockItem{}); err != nil {
		log.Fatalf("Failed to migrate stock items table: %v", err)
	}

	log.Println("PostgreSQL tables migrated successfully (Menus + Permissions + Business)")

	// Update menu_level สำหรับ records เก่าที่ยังไม่มีค่า
	updateMenuLevels()

	// เชื่อมต่อฐานข้อมูลบัญชีผู้ใช้เพิ่มเติม (MySQL เดิมสำหรับ auth/login)
	if cfg.AccountDatabaseURL != "" {
		if err := database.ConnectAccount(cfg.AccountDatabaseURL); err != nil {
			log.Fatalf("Failed to connect to account database: %v", err)
		}
		log.Println("Account/auth database is using the dedicated MySQL connection")
	} else {
		log.Println("ACCOUNT_DATABASE_URL is empty, account/auth will fallback to the main database")
	}

	// ตั้งค่า JWT service สำหรับการจัดการการยืนยันตัวตน session และ token
	jwtService, err := services.NewJWTService(cfg.JWTSecret, cfg.RedisURL)
	if err != nil {
		log.Fatalf("Failed to initialize JWT service: %v", err)
	}

	// ตั้งค่า Gin router สำหรับจัดการคำขอ HTTP
	r := gin.Default()

	// เพิ่ม CORS middleware สำหรับให้ frontend เรียก API ได้
	r.Use(middleware.CORSMiddleware())

	// เพิ่ม Prometheus middleware สำหรับเก็บค่าตัวชี้วัด
	r.Use(middleware.PrometheusMiddleware())

	// endpoint สำหรับดูค่าตัวชี้วัดของ Prometheus
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// endpoint สำหรับตรวจสอบสถานะเซิร์ฟเวอร์
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// งานเบื้องหลัง: อัปเดตค่าตัวชี้วัดฐานข้อมูลทุก 30 วินาที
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

	routes.Regions(r, jwtService)

	// เริ่มต้นเซิร์ฟเวอร์ HTTP
	log.Printf("Starting HTTP/REST server on port %s", cfg.Port)
	log.Printf("REST API: http://localhost:%s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
