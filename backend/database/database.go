package database

import (
	"database/sql"
	"log"
	"strings"

	_ "github.com/go-sql-driver/mysql"
)

// DB คือ connection pool สำหรับเชื่อมต่อฐานข้อมูล MySQL
var DB *sql.DB

// Connect เชื่อมต่อกับฐานข้อมูล MySQL
// รองรับการ parse DATE/DATETIME เป็น time.Time โดยอัตโนมัติ
func Connect(databaseURL string) error {
	var err error
	// เพิ่ม parseTime=true ถ้า DSN ยังไม่มี เพื่อให้ DATE/DATETIME
	// ถูกแปลงเป็น time.Time ใน Go struct ได้อัตโนมัติ
	if !strings.Contains(strings.ToLower(databaseURL), "parsetime=") {
		if strings.Contains(databaseURL, "?") {
			databaseURL += "&parseTime=true"
		} else {
			databaseURL += "?parseTime=true"
		}
	}

	// เปิดการเชื่อมต่อฐานข้อมูล
	DB, err = sql.Open("mysql", databaseURL)
	if err != nil {
		return err
	}

	// ทดสอบการเชื่อมต่อว่าใช้งานได้จริง
	if err = DB.Ping(); err != nil {
		return err
	}

	log.Println("Database connected successfully")
	return nil
}
