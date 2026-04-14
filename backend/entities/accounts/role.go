package entities

import base "sunshine/entities/base"

// Role เก็บบทบาท/ตำแหน่งต่างๆ ในระบบ (PostgreSQL)
type Role struct {
	ID          uint   `gorm:"primaryKey" json:"id"`
	Code        string `gorm:"size:100;uniqueIndex;not null" json:"code"` // รหัสบทบาท (ADMIN, MANAGER, STAFF, etc.)
	Name        string `gorm:"size:255;not null" json:"name"`             // ชื่อบทบาท
	Description string `gorm:"size:500" json:"description"`               // คำอธิบาย
	IsActive    bool   `gorm:"default:true" json:"is_active"`             // เปิด/ปิดการใช้งาน
	Level       int    `gorm:"default:0" json:"level"`                    // ระดับสิทธิ์ (เลขมากกว่า = สิทธิ์สูงกว่า)
	base.AuditModel
}

// TableName กำหนดชื่อตารางใน PostgreSQL
func (Role) TableName() string {
	return "roles"
}
