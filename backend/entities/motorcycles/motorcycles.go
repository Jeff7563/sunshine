package entities

import base "sunshine/entities/base"

// motorcycles.go แทนข้อมูลมอเตอร์ไซค์ในระบบ (ตาราง motorcycles ในฐานข้อมูล)
type Motorcycles struct {
	MotorcycleID int    `gorm:"column:MotorcycleID;primaryKey" json:"motorcycle_id"` // รหัสมอเตอร์ไซค์
	ModelID      int    `gorm:"column:ModelID" json:"model_id"`                      // รหัสรุ่นมอเตอร์ไซค์ (เชื่อมกับตาราง motorcycles_model)
	TypeID       int    `gorm:"column:TypeID" json:"type_id"`                        // รหัสประเภทมอเตอร์ไซค์ (เชื่อมกับตาราง motorcycles_types)
	ColerID      int    `gorm:"column:ColerID" json:"coler_id"`                      // รหัสสีมอเตอร์ไซค์ (เชื่อมกับตาราง motorcycles_coler)
	Year         int    `gorm:"column:Year" json:"year"`                             // ปีของมอเตอร์ไซค์
	LicensePlate string `gorm:"column:LicensePlate" json:"license_plate"`            // ป้ายทะเบียนมอเตอร์ไซค์
	CC           int    `gorm:"column:CC" json:"cc"`                                 // ความจุเครื่องยนต์ (cc)
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (Motorcycles) TableName() string {
	return "mt_motorcycles"
}
