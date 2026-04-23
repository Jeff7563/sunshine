package accounts

import (
	base "sunshine/entities/base"
)

// Role แทนข้อมูลประเภทของบทบาทผู้ใช้ (ตาราง ac_roles)
type Role struct {
	ID          uint   `gorm:"primaryKey" json:"id"`                          // PK -> ac_roles.id
	Name        string `gorm:"type:varchar(100);not null;unique" json:"name"` // ชื่อบทบาท (เช่น Admin, Staff)
	Code        string `gorm:"type:varchar(50);not null;unique" json:"code"`  // รหัสบทบาท (เช่น ADMIN, STAFF)
	Description string `gorm:"type:text" json:"description"`                  // คำอธิบาย
	IsActive    bool   `gorm:"default:true" json:"is_active"`                 // สถานะการใช้งาน

	base.AuditModel
}

func (Role) TableName() string {
	return "ac_roles"
}
