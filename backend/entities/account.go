package entities

import (
	"time"
)

// Account แทนข้อมูลบัญชีผู้ใช้ในระบบ (ตาราง account ในฐานข้อมูล)
type Account struct {
	AccID          int       `json:"acc_id"`            // รหัสบัญชีผู้ใช้
	GroupComID_acc int       `json:"group_com_id_acc"`  // รหัสกลุ่มบริษัท
	BranchID       int       `json:"branch_id"`         // รหัสสาขา
	PositionID     int       `json:"position_id"`       // รหัสตำแหน่งงาน
	DepID          int       `json:"dep_id"`            // รหัสแผนก
	AccStatus      string    `json:"acc_status"`        // สถานะบัญชี
	UkhID          int       `json:"ukh_id"`            // รหัส UKH
	IDCard         string    `json:"id_card"`           // เลขบัตรประชาชน
	AccUser        string    `json:"acc_user"`          // ชื่อผู้ใช้ (username)
	AccPass        string    `json:"-"`                 // รหัสผ่าน (ไม่แสดงใน JSON)
	AccSex         string    `json:"acc_sex"`           // เพศ
	PreName_acc    int       `json:"pre_name_acc"`      // คำนำหน้าชื่อ
	AccFname       string    `json:"acc_fname"`         // ชื่อ
	AccLname       string    `json:"acc_lname"`         // นามสกุล
	NickName_acc   string    `json:"nick_name_acc"`     // ชื่อเล่น
	AccDuty        string    `json:"acc_duty"`          // หน้าที่
	AccTel         string    `json:"acc_tel"`           // เบอร์โทรศัพท์
	AccLine        string    `json:"acc_line"`          // LINE ID
	AccFacebook    string    `json:"acc_facebook"`      // Facebook
	AccPicShowName string    `json:"acc_pic_show_name"` // ชื่อไฟล์รูปโปรไฟล์
	AccPicPath     string    `json:"acc_pic_path"`      // path ของรูปโปรไฟล์
	AccAddress     string    `json:"acc_address"`       // ที่อยู่ตามทะเบียนบ้าน
	AccAddressNow  string    `json:"acc_address_now"`   // ที่อยู่ปัจจุบัน
	AccStart       time.Time `json:"acc_start"`         // วันที่เริ่มงาน
	AccEnd         time.Time `json:"acc_end"`           // วันที่สิ้นสุดงาน
	OnOff          string    `json:"on_off"`            // สถานะเปิด/ปิดการใช้งาน
	OffStatus      string    `json:"off_status"`        // สถานะการออก
	Email          string    `json:"email"`             // อีเมล
	PdpaAcc        int       `json:"pdpa_acc"`          // สถานะ PDPA
	SignatureAcc   string    `json:"signature_acc"`     // ลายเซ็น
	BankIDAcc      string    `json:"bank_id_acc"`       // รหัสธนาคาร
	BankNameAcc    string    `json:"bank_name_acc"`     // ชื่อบัญชีธนาคาร
}
