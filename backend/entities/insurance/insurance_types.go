package entities

// InsuranceTypes แทนข้อมูลประเภทประกันในระบบ (ตาราง insurance_types ในฐานข้อมูล)
type InsuranceTypes struct {
	TypeID   int    `gorm:"column:TypeID;primaryKey" json:"type_id"` // รหัสประเภทประกัน
	TypeName string `gorm:"column:TypeName" json:"type_name"`       // ชื่อประเภทประกัน
}

// TableName กำหนดชื่อตาราง
func (InsuranceTypes) TableName() string {
	return "insurance_types"
}