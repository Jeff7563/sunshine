package entities

import "time"

// RegisterRequest ใช้สำหรับรับข้อมูลการลงทะเบียนผู้ใช้ใหม่
type RegisterRequest struct {
	Username string `json:"AccUser" binding:"required,min=3"` // ชื่อผู้ใช้ (ต้องมีอย่างน้อย 3 ตัวอักษร)
	Password string `json:"AccPass" binding:"required,min=6"` // รหัสผ่าน (ต้องมีอย่างน้อย 6 ตัวอักษร)
}

// LoginRequest ใช้สำหรับรับข้อมูลการเข้าสู่ระบบ
type LoginRequest struct {
	Username string `json:"AccUser" binding:"required"` // ชื่อผู้ใช้
	Password string `json:"AccPass" binding:"required"` // รหัสผ่าน
}

// AccountResponse ใช้สำหรับส่งข้อมูล account กลับไป
type AccountResponse struct {
	ID        int    `json:"id"`         // รหัส account
	Username  string `json:"username"`   // ชื่อผู้ใช้
	FirstName string `json:"first_name"` // ชื่อ
	LastName  string `json:"last_name"`  // นามสกุล
	Status    string `json:"status"`     // สถานะ
	Duty      string `json:"duty"`       // ตำแหน่ง/หน้าที่
	Tel       string `json:"tel"`        // เบอร์โทรศัพท์
	Email     string `json:"email"`      // อีเมล
}

// AuthResponse ใช้สำหรับส่งผลลัพธ์การ authentication
type AuthResponse struct {
	Token   string          `json:"token"`   // JWT token
	Account AccountResponse `json:"account"` // ข้อมูล account
}

// SessionResponse แทนข้อมูล session ปัจจุบัน
type SessionResponse struct {
	Account   AccountResponse `json:"account"`    // ข้อมูล account
	IssuedAt  time.Time       `json:"issued_at"`  // เวลาที่ออก token
	ExpiresAt time.Time       `json:"expires_at"` // เวลาที่ token จะหมดอายุ
}

// ErrorResponse ใช้สำหรับส่ง error message กลับไป
type ErrorResponse struct {
	Error string `json:"error"` // ข้อความแสดง error
}
