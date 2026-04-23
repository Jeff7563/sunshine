package accounts

import (
	base "sunshine/entities/base"
)

// UserMenu - กำหนดสิทธิ์เมนูให้ผู้ใช้โดยตรง (แบบง่าย ไม่มี role)
type UserMenu struct {
	ID      uint   `gorm:"primaryKey" json:"id"`                                                 // PK -> ac_mn_menus_sub.id
	AccUser string `gorm:"type:varchar(100);not null;index:idx_ac_mn_menus_sub" json:"acc_user"` // FK (logical) -> ac_accounts.AccUser
	MenuID  uint   `gorm:"not null;index:idx_ac_mn_menus_sub" json:"menu_id"`                    // FK -> ac_menus_main.id
	Menu    *Menu  `gorm:"foreignKey:MenuID" json:"menu,omitempty"`

	// สิทธิ์ที่ใช้งาน (View, Create, Update, Cancel, Export, Print)
	CanView   bool `gorm:"default:false" json:"can_view"`
	CanCreate bool `gorm:"default:false" json:"can_create"`
	CanUpdate bool `gorm:"default:false" json:"can_update"`
	CanCancel bool `gorm:"default:false" json:"can_cancel"`
	CanExport bool `gorm:"default:false" json:"can_export"`
	CanPrint  bool `gorm:"default:false" json:"can_print"`
	IsActive  bool `gorm:"default:true" json:"is_active"`

	base.AuditModel
}

func (UserMenu) TableName() string {
	return "ac_mn_menus_sub"
}
