package entities

import base "sunshine/entities/base"

// MotorcyclesTypes แทนข้อมูลประเภทของมอเตอร์ไซค์ในระบบ (ตาราง motorcycles_types ในฐานข้อมูล)
type MotorcyclesTypes struct {
	TypeID   int    `gorm:"column:TypeID;primaryKey" json:"type_id"` // รหัสประเภทมอเตอร์ไซค์
	TypeName string `gorm:"column:TypeName" json:"type_name"`        // ชื่อประเภทมอเตอร์ไซค์
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (MotorcyclesTypes) TableName() string {
	return "mt_motorcycles_types"
}
