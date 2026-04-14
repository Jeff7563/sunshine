package entities

import base "sunshine/entities/base"

// motorcycles_brand แทนข้อมูลยี่ห้อมอเตอร์ไซค์ในระบบ (ตาราง motorcycles_brand ในฐานข้อมูล)
type MotorcyclesBrand struct {
	BrandID   int    `gorm:"column:BrandID;primaryKey" json:"brand_id"` // รหัสยี่ห้อมอเตอร์ไซค์
	BrandName string `gorm:"column:BrandName" json:"brand_name"`        // ชื่อยี่ห้อมอเตอร์ไซค์
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (MotorcyclesBrand) TableName() string {
	return "mt_motorcycles_brand"
}
