package insurance

import base "sunshine/entities/base"

// InsuranceTypes แทนข้อมูลประเภทประกันในระบบ (ตาราง insurance_types ในฐานข้อมูล)
type InsuranceTypes struct {
	TypeID   int    `gorm:"column:TypeID;primaryKey" json:"type_id"` // PK -> isr_insurance_types.TypeID
	TypeName string `gorm:"column:TypeName" json:"type_name"`        // ชื่อประเภทประกัน
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (InsuranceTypes) TableName() string {
	return "isr_insurance_types"
}
