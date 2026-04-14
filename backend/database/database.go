package database

import (
	"log"
	"strings"

	"gorm.io/driver/mysql"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

// DB คืออินสแตนซ์ GORM สำหรับเชื่อมต่อฐานข้อมูล
var DB *gorm.DB

// PG คืออินสแตนซ์ GORM สำหรับ PostgreSQL (ชื่ออ้างอิงของ DB)
var PG *gorm.DB

// AccountDB คืออินสแตนซ์ GORM สำหรับบัญชีผู้ใช้และการยืนยันตัวตนโดยเฉพาะ
var AccountDB *gorm.DB

func openConnection(databaseURL string) (*gorm.DB, error) {
	var dialector gorm.Dialector

	// ตรวจสอบประเภทฐานข้อมูลจาก DSN
	if strings.HasPrefix(databaseURL, "postgres://") || strings.HasPrefix(databaseURL, "postgresql://") {
		// ใช้ PostgreSQL
		dialector = postgres.Open(databaseURL)
		log.Println("Connecting to PostgreSQL...")
	} else {
		// ใช้ MySQL เป็นค่าเริ่มต้น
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

	return gorm.Open(dialector, &gorm.Config{})
}

// Connect เชื่อมต่อกับฐานข้อมูล (รองรับทั้ง MySQL และ PostgreSQL) ผ่าน GORM
// ตรวจจับประเภทฐานข้อมูลจาก DSN โดยอัตโนมัติ
func Connect(databaseURL string) error {
	var err error
	DB, err = openConnection(databaseURL)
	if err != nil {
		return err
	}

	// กำหนดให้ PG เป็นชื่ออ้างอิงสำหรับการใช้งาน PostgreSQL
	PG = DB

	log.Println("Database connected successfully with GORM")
	return nil
}

// ConnectAccount เชื่อมต่อฐานข้อมูลสำหรับ account/auth โดยเฉพาะ
func ConnectAccount(databaseURL string) error {
	db, err := openConnection(databaseURL)
	if err != nil {
		return err
	}
	AccountDB = db
	log.Println("Account database connected successfully with GORM")
	return nil
}

// GetDB คืนค่าอินสแตนซ์ฐานข้อมูลหลัก
func GetDB() *gorm.DB {
	return DB
}

// GetAccountDB คืนค่า AccountDB ถ้ามี ไม่งั้น fallback เป็น DB หลัก
func GetAccountDB() *gorm.DB {
	if AccountDB != nil {
		return AccountDB
	}
	return DB
}
