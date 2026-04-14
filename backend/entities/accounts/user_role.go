package entities

import (
	base "sunshine/entities/base"
	"time"
)

// UserRole เก็บบทบาทของผู้ใช้แต่ละคน (PostgreSQL)
// User หนึ่งคนสามารถมีได้หลาย roles
type UserRole struct {
	ID         uint       `gorm:"primaryKey" json:"id"`
	AccUser    string     `gorm:"column:acc_user;size:100;not null;index:idx_user_role,unique" json:"acc_user"` // FK → account.AccUser
	RoleID     uint       `gorm:"not null;index:idx_user_role,unique" json:"role_id"`                           // FK → roles
	AssignedAt time.Time  `gorm:"autoCreateTime" json:"assigned_at"`                                            // วันที่กำหนด role
	ExpiresAt  *time.Time `json:"expires_at"`                                                                   // วันหมดอายุ (null = ไม่มีหมดอายุ)
	IsActive   bool       `gorm:"default:true" json:"is_active"`                                                // เปิด/ปิดการใช้งาน
	base.AuditModel

	// Relations
	Role Role `gorm:"foreignKey:RoleID;constraint:OnDelete:CASCADE" json:"role,omitempty"`
}

// TableName กำหนดชื่อตารางใน PostgreSQL
func (UserRole) TableName() string {
	return "user_roles"
}

// IsExpired ตรวจสอบว่า role หมดอายุหรือยัง
func (ur *UserRole) IsExpired() bool {
	if ur.ExpiresAt == nil {
		return false
	}
	return time.Now().After(*ur.ExpiresAt)
}
