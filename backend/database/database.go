package database

import (
	"log"
	"strings"

	"gorm.io/driver/mysql"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

// DB คือ GORM instance สำหรับเชื่อมต่อฐานข้อมูล
var DB *gorm.DB

// Connect เชื่อมต่อกับฐานข้อมูล (รองรับทั้ง MySQL และ PostgreSQL) ผ่าน GORM
// ตรวจจับประเภทฐานข้อมูลจาก DSN โดยอัตโนมัติ
func Connect(databaseURL string) error {
	var err error
	var dialector gorm.Dialector

	// ตรวจสอบประเภทฐานข้อมูลจาก DSN
	if strings.HasPrefix(databaseURL, "postgres://") || strings.HasPrefix(databaseURL, "postgresql://") {
		// PostgreSQL
		dialector = postgres.Open(databaseURL)
		log.Println("Connecting to PostgreSQL...")
	} else {
		// MySQL (default)
		// เพิ่ม parseTime=true ถ้า DSN ยังไม่มี เพื่อให้ DATE/DATETIME
		// ถูกแปลงเป็น time.Time ใน Go struct ได้อัตโนมัติ
		if !strings.Contains(strings.ToLower(databaseURL), "parsetime=") {
			if strings.Contains(databaseURL, "?") {
				databaseURL += "&parseTime=true"
			} else {
				databaseURL += "?parseTime=true"
			}
		}
		dialector = mysql.Open(databaseURL)
		log.Println("Connecting to MySQL...")
	}

	// เปิดการเชื่อมต่อฐานข้อมูลผ่าน GORM
	DB, err = gorm.Open(dialector, &gorm.Config{})
	if err != nil {
		return err
	}

	log.Println("Database connected successfully with GORM")
	return nil
}

// GetDB returns the database instance
func GetDB() *gorm.DB {
	return DB
}
