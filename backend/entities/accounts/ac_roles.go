package accounts

import (
	base "sunshine/entities/base"
)

type Role struct {
	ID          uint   `gorm:"primaryKey" json:"id"`
	Name        string `gorm:"type:varchar(100);not null;unique" json:"name"`  
	Code        string `gorm:"type:varchar(50);not null;unique" json:"code"`   
	Description string `gorm:"type:text" json:"description"`              	
	IsActive    bool   `gorm:"default:true" json:"is_active"`                	

	base.AuditModel
}

func (Role) TableName() string {
	return "ac_roles"
}
