package entities

import base "sunshine/entities/base"

// MotorcyclesColer แทนข้อมูลสีของมอเตอร์ไซค์ในระบบ (ตาราง motorcycles_coler ในฐานข้อมูล)
type MotorcyclesColer struct {
	ColerID   int    `gorm:"column:ColerID;primaryKey" json:"coler_id"` // รหัสสีมอเตอร์ไซค์
	ColerName string `gorm:"column:ColerName" json:"coler_name"`        // ชื่อสีมอเตอร์ไซค์
	ColerCode string `gorm:"column:ColerCode" json:"coler_code"`        // รหัสสีมอเตอร์ไซค์ (เช่น HEX code)
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (MotorcyclesColer) TableName() string {
	return "mt_motorcycles_coler"
}
