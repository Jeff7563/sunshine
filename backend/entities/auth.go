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

// UserResponse ใช้สำหรับส่งข้อมูลผู้ใช้กลับไป
type UserResponse struct {
	ID       int    `json:"id"`       // รหัสผู้ใช้
	Username string `json:"username"` // ชื่อผู้ใช้
}

// AuthResponse ใช้สำหรับส่งผลลัพธ์การ authentication
type AuthResponse struct {
	Token string       `json:"token"` // JWT token
	User  UserResponse `json:"user"`  // ข้อมูลผู้ใช้
}

// SessionResponse แทนข้อมูล session ปัจจุบันของผู้ใช้ที่ล็อกอินอยู่
type SessionResponse struct {
	User      UserResponse `json:"user"`       // ข้อมูลผู้ใช้
	IssuedAt  time.Time    `json:"issued_at"`  // เวลาที่ออก token
	ExpiresAt time.Time    `json:"expires_at"` // เวลาที่ token จะหมดอายุ
}

// ErrorResponse ใช้สำหรับส่ง error message กลับไป
type ErrorResponse struct {
	Error string `json:"error"` // ข้อความแสดง error
}
