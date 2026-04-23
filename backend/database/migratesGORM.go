package database

import (
	"log"
	"sunshine/database/schema"
)

// AutoMigrate รัน GORM AutoMigrate สำหรับ entities ทั้งหมด
func AutoMigrate() error {
	if DB == nil {
		return nil
	}

	log.Println("กำลังรัน GORM AutoMigrate...")

	if err := DB.AutoMigrate(schema.AllEntities()...); err != nil {
		log.Printf("❌ ไม่สามารถสร้างตาราง: %v", err)
		return err
	}

	log.Println("✅ AutoMigrate เสร็จสมบูรณ์")
	return nil
}
