package authdto

import "time"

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
	Role        string    `json:"role"`          // ชื่อบทบาท
}

// MenuResponse แทนข้อมูลเมนูและสิทธิ์
type MenuResponse struct {
	ID            uint            `json:"id"`
	Name          string          `json:"name"`
	Code          string          `json:"code"`
	Path          string          `json:"path"`
	Icon          string          `json:"icon"`
	OrderNum      int             `json:"order_num"`
	ParentID      *uint           `json:"parent_id"`
	MenuLevel     int             `json:"menu_level"`
	ShowInSidebar bool            `json:"show_in_sidebar"`
	IsActive      bool            `json:"is_active"`
	Description   string          `json:"description"`
	Permissions   map[string]bool `json:"permissions,omitempty"`
}

// AccountPermissionResponse แทนข้อมูลสิทธิ์สำหรับแต่ละเมนูของบัญชีผู้ใช้
type AccountPermissionResponse struct {
	MenuID    uint   `json:"menu_id"`
	MenuCode  string `json:"menu_code"`
	MenuName  string `json:"menu_name"`
	CanView   bool   `json:"can_view"`
	CanCreate bool   `json:"can_create"`
	CanUpdate bool   `json:"can_update"`
	CanCancel bool   `json:"can_cancel"`
	CanExport bool   `json:"can_export"`
	CanPrint  bool   `json:"can_print"`
}

// SetAccountPermissionsRequest ใช้รับข้อมูลบันทึกสิทธิ์ของบัญชีผู้ใช้
type SetAccountPermissionsRequest struct {
	AccUser     string `json:"acc_user"`
	Username    string `json:"username,omitempty"`
	Permissions []struct {
		MenuID    uint `json:"menu_id" binding:"required"`
		CanView   bool `json:"can_view"`
		CanCreate bool `json:"can_create"`
		CanUpdate bool `json:"can_update"`
		CanCancel bool `json:"can_cancel"`
		CanExport bool `json:"can_export"`
		CanPrint  bool `json:"can_print"`
	} `json:"permissions" binding:"required"`
}

// AuthResponse ใช้สำหรับส่งผลลัพธ์การ authentication
type AuthResponse struct {
	Token   string          `json:"token"`   // JWT token
	Account AccountResponse `json:"account"` // ข้อมูล account
	Menus   []MenuResponse  `json:"menus"`   // รายการเมนูและสิทธิ์
}

// SessionResponse แทนข้อมูล session ปัจจุบัน
type SessionResponse struct {
	Account   AccountResponse `json:"account"`    // ข้อมูล account
	IssuedAt  time.Time       `json:"issued_at"`  // เวลาที่ออก token
	ExpiresAt time.Time       `json:"expires_at"` // เวลาที่ token จะหมดอายุ
}
