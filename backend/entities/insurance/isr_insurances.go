package insurance

import base "sunshine/entities/base"

// Insurance แทนข้อมูลประกันในระบบ (ตาราง insurance ในฐานข้อมูล)
type Insurances struct {
	InsuranceID   int    `gorm:"column:InsuranceID;primaryKey" json:"insurance_id"` // PK -> isr_insurances.InsuranceID
	AccID         int    `gorm:"column:AccID" json:"acc_id"`                        // FK -> ac_accounts.AccID
	InsuranceType string `gorm:"column:InsuranceType" json:"insurance_type"`        // ประเภทของประกัน
	Provider      string `gorm:"column:Provider" json:"provider"`                   // FK (logical) -> isr_insurance_companys.CompanyName
	StartDate     string `gorm:"column:StartDate" json:"start_date"`                // วันที่เริ่มต้นประกัน
	EndDate       string `gorm:"column:EndDate" json:"end_date"`                    // วันที่สิ้นสุดประกัน
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (Insurances) TableName() string {
	return "isr_insurances"
}
