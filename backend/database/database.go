package database

import (
	"log"
	"time"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

// DB คืออินสแตนซ์ GORM สำหรับเชื่อมต่อฐานข้อมูล PostgreSQL
var DB *gorm.DB

// PG คืออินสแตนซ์ GORM สำหรับ PostgreSQL (ชื่ออ้างอิงของ DB)
var PG *gorm.DB

func openConnection(databaseURL string) (*gorm.DB, error) {
	dialector := postgres.Open(databaseURL)
	log.Println("Connecting to PostgreSQL...")

	var db *gorm.DB
	var err error

	// retry 10 ครั้ง รอ 3 วินาทีต่อครั้ง รองรับกรณี DB เพิ่งเริ่ม/restart
	for i := 1; i <= 10; i++ {
		db, err = gorm.Open(dialector, &gorm.Config{})
		if err == nil {
			// ทดสอบ ping จริงว่าเชื่อมต่อได้
			sqlDB, pingErr := db.DB()
			if pingErr == nil {
				pingErr = sqlDB.Ping()
			}
			if pingErr == nil {
				break
			}
			err = pingErr
		}
		log.Printf("DB connection attempt %d/10 failed: %v — retrying in 3s...", i, err)
		time.Sleep(3 * time.Second)
	}
	if err != nil {
		return nil, err
	}

	// ตั้งค่า connection pool เพื่อป้องกัน stale connections
	sqlDB, _ := db.DB()
	sqlDB.SetMaxOpenConns(25)
	sqlDB.SetMaxIdleConns(5)
	sqlDB.SetConnMaxLifetime(5 * time.Minute)
	sqlDB.SetConnMaxIdleTime(2 * time.Minute)

	return db, nil
}

// Connect เชื่อมต่อกับฐานข้อมูล PostgreSQL ผ่าน GORM
func Connect(databaseURL string) error {
	var err error
	DB, err = openConnection(databaseURL)
	if err != nil {
		return err
	}

	// กำหนดให้ PG เป็นชื่ออ้างอิงสำหรับการใช้งาน PostgreSQL
	PG = DB

	log.Println("Database connected successfully with GORM (PostgreSQL only)")
	return nil
}

// GetDB คืนค่าอินสแตนซ์ฐานข้อมูลหลัก
func GetDB() *gorm.DB {
	return DB
}
