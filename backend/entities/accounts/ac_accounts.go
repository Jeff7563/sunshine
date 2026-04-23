package accounts

import (
	"time"
)

// Account บัญชีผู้ใช้ระบบ (PK: AccID, FK: RoleID, BranchID, PositionID, DepID)
type Account struct {
	AccID          int       `gorm:"column:AccID;primaryKey" json:"acc_id"`          // PK: รหัสบัญชีผู้ใช้
	GroupComID_acc int       `gorm:"column:GroupComID_acc" json:"group_com_id_acc"`  // FK -> cp_companys.CompanyID
	BranchID       int       `gorm:"column:BranchID" json:"branch_id"`               // FK -> br_branches.BranchID
	PositionID     int       `gorm:"column:PositionID" json:"position_id"`           // FK -> positions.PositionID
	DepID          int       `gorm:"column:DepID" json:"dep_id"`                     // FK -> dp_departments.DepartmentID                     // รหัสแผนก
	AccStatus      string    `gorm:"column:AccStatus" json:"acc_status"`             // สถานะบัญชี
	UkhID          int       `gorm:"column:UkhID" json:"ukh_id"`                     // รหัส UKH
	IDCard         string    `gorm:"column:IDCard" json:"id_card"`                   // เลขบัตรประชาชน
	AccUser        string    `gorm:"column:AccUser" json:"acc_user"`                 // ชื่อผู้ใช้ (username)
	AccPass        string    `gorm:"column:AccPass" json:"-"`                        // รหัสผ่าน (ไม่แสดงใน JSON)
	AccSex         string    `gorm:"column:AccSex" json:"acc_sex"`                   // เพศ
	PreName_acc    int       `gorm:"column:PreName_acc" json:"pre_name_acc"`         // คำนำหน้าชื่อ
	AccFname       string    `gorm:"column:AccFname" json:"acc_fname"`               // ชื่อ
	AccLname       string    `gorm:"column:AccLname" json:"acc_lname"`               // นามสกุล
	NickName_acc   string    `gorm:"column:NickName_acc" json:"nick_name_acc"`       // ชื่อเล่น
	AccDuty        string    `gorm:"column:AccDuty" json:"acc_duty"`                 // หน้าที่
	AccTel         string    `gorm:"column:AccTel" json:"acc_tel"`                   // เบอร์โทรศัพท์
	AccLine        string    `gorm:"column:AccLine" json:"acc_line"`                 // LINE ID
	AccFacebook    string    `gorm:"column:AccFacebook" json:"acc_facebook"`         // Facebook
	AccPicShowName string    `gorm:"column:AccPicShowName" json:"acc_pic_show_name"` // ชื่อไฟล์รูปโปรไฟล์
	AccPicPath     string    `gorm:"column:AccPicPath" json:"acc_pic_path"`          // path ของรูปโปรไฟล์
	AccAddress     string    `gorm:"column:AccAddress" json:"acc_address"`           // ที่อยู่ตามทะเบียนบ้าน
	AccAddressNow  string    `gorm:"column:AccAddressNow" json:"acc_address_now"`    // ที่อยู่ปัจจุบัน
	AccStart       time.Time `gorm:"column:AccStart" json:"acc_start"`               // วันที่เริ่มงาน
	AccEnd         time.Time `gorm:"column:AccEnd" json:"acc_end"`                   // วันที่สิ้นสุดงาน
	OnOff          string    `gorm:"column:OnOff" json:"on_off"`                     // สถานะเปิด/ปิดการใช้งาน
	OffStatus      string    `gorm:"column:OffStatus" json:"off_status"`             // สถานะการออก
	Email          string    `gorm:"column:Email" json:"email"`                      // อีเมล
	PdpaAcc        int       `gorm:"column:PdpaAcc" json:"pdpa_acc"`                 // สถานะ PDPA
	SignatureAcc   string    `gorm:"column:SignatureAcc" json:"signature_acc"`       // ลายเซ็น
	BankIDAcc      string    `gorm:"column:BankIDAcc" json:"bank_id_acc"`            // รหัสธนาคาร
	BankNameAcc    string    `gorm:"column:BankNameAcc" json:"bank_name_acc"`        // ชื่อบัญชีธนาคาร

	// Role System
	RoleID *uint `gorm:"column:RoleID" json:"role_id"` // รหัสบทบาท
	Role   *Role `gorm:"foreignKey:RoleID" json:"role,omitempty"`

	// Security
	UpdatePassDate *time.Time `gorm:"column:UpdatePassDate" json:"update_pass_date"` // วันที่มีการเปลี่ยนรหัสล่าสุด
}

// TableName กำหนดชื่อตาราง
func (Account) TableName() string {
	return "ac_account"
}
