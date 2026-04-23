package accounts

import base "sunshine/entities/base"

// Menu เก็บเมนูหลักทั้งหมดในระบบ (PostgreSQL)
type Menu struct {
	ID            uint   `gorm:"primaryKey" json:"id"`                      // PK -> ac_menus_main.id
	Code          string `gorm:"size:100;uniqueIndex;not null" json:"code"` // รหัสเมนู (unique)
	Name          string `gorm:"size:255;not null" json:"name"`             // ชื่อเมนู
	Path          string `gorm:"size:500" json:"path"`                      // URL path
	Icon          string `gorm:"size:100" json:"icon"`                      // ชื่อ icon (จาก lucide-react)
	ParentID      *uint  `gorm:"index" json:"parent_id"`                    // FK (self) -> ac_menus_main.id, null = top level
	MenuLevel     int    `gorm:"default:1;not null" json:"menu_level"`      // ระดับเมนู (1=หลัก, 2=ย่อย, 3=ย่อยของย่อย)
	OrderNum      int    `gorm:"default:0" json:"order_num"`                // ลำดับการแสดงผล
	ShowInSidebar bool   `gorm:"default:true" json:"show_in_sidebar"`       // แสดงใน sidebar หรือไม่
	IsActive      bool   `gorm:"default:true" json:"is_active"`             // เปิด/ปิดการใช้งาน
	Description   string `gorm:"size:500" json:"description"`               // คำอธิบาย
	base.AuditModel
}

// TableName กำหนดชื่อตารางใน PostgreSQL
func (Menu) TableName() string {
	return "ac_menus_main"
}
