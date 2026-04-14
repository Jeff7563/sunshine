package entities

import base "sunshine/entities/base"

// MenuPermission เก็บสิทธิ์พิเศษ (override) สำหรับผู้ใช้เฉพาะคน (PostgreSQL)
// ถ้าไม่มีข้อมูลใน table นี้ จะใช้สิทธิ์จาก role_permissions แทน
type MenuPermission struct {
	ID         uint   `gorm:"primaryKey" json:"id"`
	AccUser    string `gorm:"column:acc_user;size:100;index:idx_accuser_menu,unique;not null" json:"acc_user"` // FK → account.AccUser
	MenuID     uint   `gorm:"not null;index:idx_accuser_menu,unique" json:"menu_id"`                           // FK → menus
	CanView    bool   `gorm:"default:true" json:"can_view"`                                                    // ดูได้
	CanCreate  bool   `gorm:"default:false" json:"can_create"`                                                 // สร้างได้
	CanUpdate  bool   `gorm:"default:false" json:"can_update"`                                                 // แก้ไขได้
	CanDelete  bool   `gorm:"default:false" json:"can_delete"`                                                 // ลบได้
	CanExport  bool   `gorm:"default:false" json:"can_export"`                                                 // Export ได้
	CanPrint   bool   `gorm:"default:false" json:"can_print"`                                                  // พิมพ์ได้
	CanApprove bool   `gorm:"default:false" json:"can_approve"`                                                // อนุมัติได้
	IsOverride bool   `gorm:"default:true" json:"is_override"`                                                 // เป็น override หรือไม่
	base.AuditModel

	// Relations
	Menu Menu `gorm:"foreignKey:MenuID;constraint:OnDelete:CASCADE" json:"menu,omitempty"`
}

// TableName กำหนดชื่อตารางใน PostgreSQL
func (MenuPermission) TableName() string {
	return "menu_permissions"
}

// UpsertMenuPermissionRequest ใช้สำหรับเพิ่ม/แก้ไขสิทธิ์เมนูของผู้ใช้การรับข้อมูลจาก API
type UpsertMenuPermissionRequest struct {
	AccUser    string `json:"acc_user" binding:"required"`
	MenuID     uint   `json:"menu_id" binding:"required"`
	CanView    bool   `json:"can_view"`
	CanCreate  bool   `json:"can_create"`
	CanUpdate  bool   `json:"can_update"`
	CanDelete  bool   `json:"can_delete"`
	CanExport  bool   `json:"can_export"`
	CanPrint   bool   `json:"can_print"`
	CanApprove bool   `json:"can_approve"`
}
