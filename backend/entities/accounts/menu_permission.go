package entities

import base "sunshine/entities/base"

// MenuPermission เก็บสิทธิ์การเข้าถึงเมนูของผู้ใช้ใน PostgreSQL
type MenuPermission struct {
	ID        uint   `gorm:"primaryKey" json:"id"`
	AccUser   string `gorm:"column:acc_user;size:100;index:idx_accuser_menu,unique;not null" json:"acc_user"`
	MenuCode  string `gorm:"size:100;index:idx_accuser_menu,unique;not null" json:"menu_code"`
	MenuName  string `gorm:"size:255;not null" json:"menu_name"`
	CanView   bool   `gorm:"default:true" json:"can_view"`
	CanCreate bool   `gorm:"default:false" json:"can_create"`
	CanUpdate bool   `gorm:"default:false" json:"can_update"`
	CanDelete bool   `gorm:"default:false" json:"can_delete"`
	base.AuditModel
}

// TableName กำหนดชื่อตารางใน PostgreSQL
func (MenuPermission) TableName() string {
	return "menu_permissions"
}

// UpsertMenuPermissionRequest ใช้สำหรับเพิ่ม/แก้ไขสิทธิ์เมนูของผู้ใช้การรับข้อมูลจาก API
type UpsertMenuPermissionRequest struct {
	AccUser   string `json:"acc_user" binding:"required"`
	MenuCode  string `json:"menu_code" binding:"required"`
	MenuName  string `json:"menu_name" binding:"required"`
	CanView   bool   `json:"can_view"`
	CanCreate bool   `json:"can_create"`
	CanUpdate bool   `json:"can_update"`
	CanDelete bool   `json:"can_delete"`
}

