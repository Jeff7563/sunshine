package entities

import "time"

// RegisterRequest ใช้สำหรับรับข้อมูลการลงทะเบียนผู้ใช้ใหม่
type RegisterRequest struct {
	Username string `json:"AccUser" binding:"required,min=3"` // ชื่อผู้ใช้ (ต้องมีอย่างน้อย 3 ตัวอักษร)
	Password string `json:"AccPass" binding:"required,min=6"` // รหัสผ่าน (ต้องมีอย่างน้อย 6 ตัวอักษร)
}

// LoginRequest ใช้สำหรับรับข้อมูลการเข้าสู่ระบบ
type LoginRequest struct {
	Username   string `json:"AccUser" binding:"required"` // ชื่อผู้ใช้
	Password   string `json:"AccPass" binding:"required"` // รหัสผ่าน
	RememberMe bool   `json:"rememberMe"`                 // จดจำฉันไว้
}

// AccountResponse ใช้สำหรับส่งข้อมูล account กลับไป
type AccountResponse struct {
	ID          int       `json:"id"`            // รหัส account
	Username    string    `json:"username"`      // ชื่อผู้ใช้
	FirstName   string    `json:"first_name"`    // ชื่อ
	LastName    string    `json:"last_name"`     // นามสกุล
	Status      string    `json:"status"`        // สถานะ
	Duty        string    `json:"duty"`          // ตำแหน่ง/หน้าที่
	Tel         string    `json:"tel"`           // เบอร์โทรศัพท์
	Email       string    `json:"email"`         // อีเมล
	GroupComID  int       `json:"group_com_id"`  // รหัสกลุ่มบริษัท
	BranchID    int       `json:"branch_id"`     // รหัสสาขา
	PositionID  int       `json:"position_id"`   // รหัสตำแหน่งงาน
	DepID       int       `json:"dep_id"`        // รหัสแผนก
	UkhID       int       `json:"ukh_id"`        // รหัส UKH
	IDCard      string    `json:"id_card"`       // เลขบัตรประชาชน
	Sex         string    `json:"sex"`           // เพศ
	PreName     int       `json:"pre_name"`      // คำนำหน้าชื่อ
	NickName    string    `json:"nick_name"`     // ชื่อเล่น
	Line        string    `json:"line"`          // LINE ID
	Facebook    string    `json:"facebook"`      // Facebook
	PicShowName string    `json:"pic_show_name"` // ชื่อไฟล์รูปโปรไฟล์
	PicPath     string    `json:"pic_path"`      // path ของรูปโปรไฟล์
	Address     string    `json:"address"`       // ที่อยู่ตามทะเบียนบ้าน
	AddressNow  string    `json:"address_now"`   // ที่อยู่ปัจจุบัน
	AccStart    time.Time `json:"acc_start"`     // วันที่เริ่มงาน
	AccEnd      time.Time `json:"acc_end"`       // วันที่สิ้นสุดงาน
	OnOff       string    `json:"on_off"`        // สถานะเปิด/ปิดการใช้งาน
	OffStatus   string    `json:"off_status"`    // สถานะการออก
	Pdpa        int       `json:"pdpa"`          // สถานะ PDPA
	Signature   string    `json:"signature"`     // ลายเซ็น
	BankID      string    `json:"bank_id"`       // รหัสธนาคาร
	BankName    string    `json:"bank_name"`     // ชื่อบัญชีธนาคาร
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
