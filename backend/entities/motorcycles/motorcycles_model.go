package entities

import base "sunshine/entities/base"

// MotorcyclesModel แทนข้อมูลรุ่นของมอเตอร์ไซค์ในระบบ (ตาราง motorcycles_model ในฐานข้อมูล)
type MotorcyclesModel struct {
	ModelID   int    `gorm:"column:ModelID;primaryKey" json:"model_id"` // รหัสรุ่นมอเตอร์ไซค์
	ModelName string `gorm:"column:ModelName" json:"model_name"`        // ชื่อรุ่นมอเตอร์ไซค์
	SubModel  string `gorm:"column:SubModel" json:"sub_model"`          // ชื่อรุ่นย่อยของมอเตอร์ไซค์
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (MotorcyclesModel) TableName() string {
	return "mt_motorcycles_model"
}
