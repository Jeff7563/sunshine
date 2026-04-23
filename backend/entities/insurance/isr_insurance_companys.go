package insurance

import base "sunshine/entities/base"

// InsuranceCompany แทนข้อมูลบริษัทประกันในระบบ (ตาราง insurance_companys ในฐานข้อมูล)
type InsuranceCompanys struct {
	CompanyID   int    `gorm:"column:CompanyID;primaryKey" json:"company_id"` // PK -> isr_insurance_companys.CompanyID
	CompanyName string `gorm:"column:CompanyName" json:"company_name"`        // ชื่อบริษัทประกัน
	Address1    string `gorm:"column:Address1" json:"address1"`               // ที่อยู่บริษัทประกัน
	Address2    string `gorm:"column:Address2" json:"address2"`               // ที่อยู่บริษัทประกัน (เพิ่มเติม)
	Phone       string `gorm:"column:Phone" json:"phone"`                     // เบอร์โทรศัพท์บริษัทประกัน
	Email       string `gorm:"column:Email" json:"email"`                     // อีเมลบริษัทประกัน
	TaxpayerID  string `gorm:"column:TaxpayerID" json:"taxpayer_id"`          // เลขประจำตัวผู้เสียภาษีบริษัทประกัน
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (InsuranceCompanys) TableName() string {
	return "isr_insurance_companys"
}
