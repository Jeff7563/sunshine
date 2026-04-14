package entities

import base "sunshine/entities/base"

// RolePermission เก็บสิทธิ์การเข้าถึงเมนูของแต่ละบทบาท (PostgreSQL)
type RolePermission struct {
	ID         uint `gorm:"primaryKey" json:"id"`
	RoleID     uint `gorm:"not null;index:idx_role_menu,unique" json:"role_id"` // FK → roles
	MenuID     uint `gorm:"not null;index:idx_role_menu,unique" json:"menu_id"` // FK → menus
	CanView    bool `gorm:"default:true" json:"can_view"`                       // ดูได้
	CanCreate  bool `gorm:"default:false" json:"can_create"`                    // สร้างได้
	CanUpdate  bool `gorm:"default:false" json:"can_update"`                    // แก้ไขได้
	CanDelete  bool `gorm:"default:false" json:"can_delete"`                    // ลบได้
	CanExport  bool `gorm:"default:false" json:"can_export"`                    // Export ได้
	CanPrint   bool `gorm:"default:false" json:"can_print"`                     // พิมพ์ได้
	CanApprove bool `gorm:"default:false" json:"can_approve"`                   // อนุมัติได้
	base.AuditModel

	// Relations
	Role Role `gorm:"foreignKey:RoleID;constraint:OnDelete:CASCADE" json:"role,omitempty"`
	Menu Menu `gorm:"foreignKey:MenuID;constraint:OnDelete:CASCADE" json:"menu,omitempty"`
}

// TableName กำหนดชื่อตารางใน PostgreSQL
func (RolePermission) TableName() string {
	return "role_permissions"
}
