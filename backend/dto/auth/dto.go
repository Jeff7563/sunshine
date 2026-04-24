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
	AccID           int       `json:"acc_id"`           // รหัส account
	AccUser         string    `json:"acc_user"`         // ชื่อผู้ใช้
	AccFname        string    `json:"acc_fname"`        // ชื่อ
	AccLname        string    `json:"acc_lname"`        // นามสกุล
	AccStatus       string    `json:"acc_status"`       // สถานะ
	AccDuty         string    `json:"acc_duty"`         // ตำแหน่ง/หน้าที่
	AccTel          string    `json:"acc_tel"`          // เบอร์โทรศัพท์
	Email           string    `json:"email"`            // อีเมล
	GroupComID_acc  int       `json:"group_com_id_acc"` // รหัสกลุ่มบริษัท
	BranchID        int       `json:"branch_id"`        // รหัสสาขา
	PositionID      int       `json:"position_id"`      // รหัสตำแหน่งงาน
	DepID           int       `json:"dep_id"`           // รหัสแผนก
	UkhID           int       `json:"ukh_id"`           // รหัส UKH
	IDCard          string    `json:"id_card"`          // เลขบัตรประชาชน
	AccSex          string    `json:"acc_sex"`          // เพศ
	PreName_acc     int       `json:"pre_name_acc"`     // คำนำหน้าชื่อ
	NickName_acc    string    `json:"nick_name_acc"`    // ชื่อเล่น
	AccLine         string    `json:"acc_line"`         // LINE ID
	AccFacebook     string    `json:"acc_facebook"`     // Facebook
	AccPicShowName  string    `json:"acc_pic_show_name"` // ชื่อไฟล์รูปโปรไฟล์
	AccPicPath      string    `json:"acc_pic_path"`      // path ของรูปโปรไฟล์
	AccAddress      string    `json:"acc_address"`       // ที่อยู่ตามทะเบียนบ้าน
	AccAddressNow   string    `json:"acc_address_now"`   // ที่อยู่ปัจจุบัน
	AccStart        time.Time `json:"acc_start"`         // วันที่เริ่มงาน
	AccEnd          time.Time `json:"acc_end"`           // วันที่สิ้นสุดงาน
	OnOff           string    `json:"on_off"`            // สถานะเปิด/ปิดการใช้งาน
	OffStatus       string    `json:"off_status"`        // สถานะการออก
	Pdpa_acc        int       `json:"pdpa_acc"`          // สถานะ PDPA
	Signature_acc   string    `json:"signature_acc"`     // ลายเซ็น
	BankID          string    `json:"bank_id"`           // รหัสธนาคาร
	BankName        string    `json:"bank_name"`         // ชื่อบัญชีธนาคาร
	Role            string    `json:"role"`              // ชื่อบทบาท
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
