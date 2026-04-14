package entities

import base "sunshine/entities/base"

// Menu เก็บเมนูหลักทั้งหมดในระบบ (PostgreSQL)
type Menu struct {
	ID          uint   `gorm:"primaryKey" json:"id"`
	Code        string `gorm:"size:100;uniqueIndex;not null" json:"code"` // รหัสเมนู (unique)
	Name        string `gorm:"size:255;not null" json:"name"`             // ชื่อเมนู
	Path        string `gorm:"size:500" json:"path"`                      // URL path
	Icon        string `gorm:"size:100" json:"icon"`                      // ชื่อ icon (จาก lucide-react)
	ParentID    *uint  `gorm:"index" json:"parent_id"`                    // เมนูแม่ (null = top level)
	OrderNum    int    `gorm:"default:0" json:"order_num"`                // ลำดับการแสดงผล
	IsActive    bool   `gorm:"default:true" json:"is_active"`             // เปิด/ปิดการใช้งาน
	Description string `gorm:"size:500" json:"description"`               // คำอธิบาย
	base.AuditModel
}

// TableName กำหนดชื่อตารางใน PostgreSQL
func (Menu) TableName() string {
	return "mn_menus"
}
