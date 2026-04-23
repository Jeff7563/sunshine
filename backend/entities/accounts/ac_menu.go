package entities

import (
	base "sunshine/entities/base"
)

// UserMenu - กำหนดสิทธิ์เมนูให้ผู้ใช้โดยตรง (แบบง่าย ไม่มี role)
type UserMenu struct {
	ID      uint   `gorm:"primaryKey" json:"id"`
	AccUser string `gorm:"type:varchar(100);not null;index:idx_ac_mn_menus_sub" json:"acc_user"` // username
	MenuID  uint   `gorm:"not null;index:idx_ac_mn_menus_sub" json:"menu_id"`
	Menu    *Menu  `gorm:"foreignKey:MenuID" json:"menu,omitempty"`

	// สิทธิ์ 6 ประเภท
	CanView    bool `gorm:"default:false" json:"can_view"`
	CanCreate  bool `gorm:"default:false" json:"can_create"`
	CanUpdate  bool `gorm:"default:false" json:"can_update"`
	CanDelete  bool `gorm:"default:false" json:"can_delete"`
	CanExport  bool `gorm:"default:false" json:"can_export"`
	CanPrint   bool `gorm:"default:false" json:"can_print"`

	IsActive bool `gorm:"default:true" json:"is_active"`

	base.AuditModel
}

func (UserMenu) TableName() string {
	return "ac_mn_menus_sub"
}
