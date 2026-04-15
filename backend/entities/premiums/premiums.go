package entities

import base "sunshine/entities/base"

// premium.go แทนข้อมูลพรีเมียมในระบบ (ตาราง premiums ในฐานข้อมูล)
type Premiums struct {
	PremiumID   int     `gorm:"column:PremiumID;primaryKey" json:"premium_id"` // รหัสพรีเมียม
	PremiumName string  `gorm:"column:PremiumName" json:"premium_name"`        // ชื่อพรีเมียม
	Price       float64 `gorm:"column:Price" json:"price"`                      // ราคาพรีเมียม
	base.AuditModel	
}

// TableName กำหนดชื่อตาราง
func (Premiums) TableName() string {
	return "mt_premiums"
}
