package main

import (
	"log"
	"sunshine/config"
	"sunshine/database"
	"sunshine/tools/checklib"
)

// check-entities.go - ใช้เช็คว่ามี entities อะไรบ้างใน migration
// วิธีรัน: cd tools && go run check-entities.go
func main() {
	log.Println("🔍 เช็ครายการ Entities และสถานะ Migration")

	// แสดงรายการ entities ทั้งหมด
	checklib.ListAllEntities()

	// Connect database เพื่อเช็คสถานะตาราง
	cfg := config.Load()
	if err := database.Connect(cfg.DatabaseURL); err != nil {
		log.Fatalf("❌ ไม่สามารถเชื่อมต่อ database: %v", err)
	}

	// เช็คว่าตารางไหนมีอยู่แล้ว ตารางไหนยังไม่มี
	if err := checklib.CheckMigrationStatus(); err != nil {
		log.Fatalf("❌ เกิดข้อผิดพลาด: %v", err)
	}

	log.Println("\n✅ เช็คเสร็จสิ้น")
}
