package accounts

import base "sunshine/entities/base"

type Menu struct {
	ID            uint   `gorm:"primaryKey" json:"id"`
	Code          string `gorm:"size:100;uniqueIndex;not null" json:"code"`
	Name          string `gorm:"size:255;not null" json:"name"`
	Path          string `gorm:"size:500" json:"path"`
	Icon          string `gorm:"size:100" json:"icon"`
	ParentID      *uint  `gorm:"index" json:"parentId"`
	MenuLevel     int    `gorm:"default:1;not null" json:"menuLevel"`
	OrderNum      int    `gorm:"default:0" json:"orderNum"`
	ShowInSidebar bool   `gorm:"default:true" json:"showInSidebar"`
	IsActive      bool   `gorm:"default:true" json:"isActive"`
	Description   string `gorm:"size:500" json:"description"`
	base.AuditModel
}
func (Menu) TableName() string {
	return "ac_menus_main"
}
