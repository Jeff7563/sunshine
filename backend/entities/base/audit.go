package base

import (
	"time"

	"gorm.io/gorm"
)

// AuditModel เป็น base struct สำหรับเก็บข้อมูล audit ในทุกตาราง
// ฝัง (embed) struct นี้ในทุก entity เพื่อให้มีฟิลด์ audit อัตโนมัติ
type AuditModel struct {
	CreatedAt     time.Time      `gorm:"autoCreateTime" json:"created_at"`                                 // วันที่สร้าง
	UpdatedAt     time.Time      `gorm:"autoUpdateTime" json:"updated_at"`                                 // วันที่อัพเดตล่าสุด
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`                                // วันที่ลบ (soft delete)
	UpdatedBy     *int           `gorm:"column:updated_by" json:"updated_by,omitempty"`                    // รหัสผู้แก้ไขล่าสุด
	UpdatedByName *string        `gorm:"column:updated_by_name;size:255" json:"updated_by_name,omitempty"` // ชื่อผู้แก้ไขล่าสุด
}
