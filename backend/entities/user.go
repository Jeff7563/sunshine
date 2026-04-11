package entities

import "time"

// User แทนข้อมูลผู้ใช้สำหรับระบบ authentication
type User struct {
	ID           int       `json:"id"`           // รหัสผู้ใช้
	Username     string    `json:"username"`     // ชื่อผู้ใช้
	PasswordHash string    `json:"-"`            // รหัสผ่านที่เข้ารหัสแล้ว (ไม่แสดงใน JSON)
	CreatedAt    time.Time `json:"created_at"`   // วันที่สร้างบัญชี
}
