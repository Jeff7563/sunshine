package authdto

import "time"

// AccountResponse ใช้สำหรับส่งข้อมูล account กลับไป
type AccountResponse struct {
	AccID          int    `json:"acc_id"`           // รหัส account
	AccUser        string `json:"acc_user"`         // ชื่อผู้ใช้
	AccFname       string `json:"acc_fname"`        // ชื่อ
	AccLname       string `json:"acc_lname"`        // นามสกุล
	AccStatus      string `json:"acc_status"`       // สถานะ
	AccDuty        string `json:"acc_duty"`         // ตำแหน่ง/หน้าที่
	AccTel         string `json:"acc_tel"`          // เบอร์โทรศัพท์
	Email          string `json:"email"`            // อีเมล
	NickName_acc   string `json:"nick_name_acc"`    // ชื่อเล่น
	GroupComID_acc int    `json:"group_com_id_acc"` // รหัสกลุ่มบริษัท
	BranchID       int    `json:"branch_id"`        // รหัสสาขา
	PositionID     int    `json:"position_id"`      // รหัสตำแหน่งงาน
	DepID          int    `json:"dep_id"`           // รหัสแผนก
	Role           string `json:"role"`             // ชื่อบทบาท
}

// MenuResponse แทนข้อมูลเมนูและสิทธิ์
type MenuResponse struct {
	ID           uint            `json:"id"`
	Name         string          `json:"name"`
	Code         string          `json:"code"`
	Path         string          `json:"path"`
	Icon         string          `json:"icon"`
	OrderNum     int             `json:"order_num"`
	ParentID     *uint           `json:"parent_id"`
	MenuLevel    int             `json:"menu_level"`
	ShowInNavbar bool            `json:"show_in_navbar"`
	IsActive     bool            `json:"is_active"`
	Description  string          `json:"description"`
	Permissions  map[string]bool `json:"permissions,omitempty"`
}

// AccountPermissionResponse แทนข้อมูลสิทธิ์สำหรับแต่ละเมนูของบัญชีผู้ใช้
type AccountPermissionResponse struct {
	MenuID    uint   `json:"menu_id"`
	MenuCode  string `json:"menu_code"`
	MenuName  string `json:"menu_name"`
	CanView   bool   `json:"view"`
	CanCreate bool   `json:"create"`
	CanUpdate bool   `json:"update"`
	CanCancel bool   `json:"cancel"`
	CanExport bool   `json:"export"`
	CanPrint  bool   `json:"print"`
}

// SetAccountPermissionsRequest ใช้รับข้อมูลบันทึกสิทธิ์ของบัญชีผู้ใช้
type SetAccountPermissionsRequest struct {
	AccUser     string `json:"acc_user"`
	Username    string `json:"username,omitempty"`
	Permissions []struct {
		MenuID    uint `json:"menu_id" binding:"required"`
		CanView   bool `json:"view"`
		CanCreate bool `json:"create"`
		CanUpdate bool `json:"update"`
		CanCancel bool `json:"cancel"`
		CanExport bool `json:"export"`
		CanPrint  bool `json:"print"`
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

// IntranetLoginRequest ใช้สำหรับรับ token จาก Intranet
type IntranetLoginRequest struct {
	Token string `json:"token" binding:"required"` // Intranet token
}
