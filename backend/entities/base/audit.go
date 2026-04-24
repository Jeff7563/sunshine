package base

import (
	"time"

	"gorm.io/gorm"
)
type AuditModel struct {
	CreatedAt     time.Time      `gorm:"autoCreateTime" json:"created_at"`
	UpdatedAt     time.Time      `gorm:"autoUpdateTime" json:"updated_at"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
	UpdatedBy     *int           `gorm:"column:updated_by" json:"updated_by,omitempty"`
	UpdatedByName *string        `gorm:"column:updated_by_name;size:255" json:"updated_by_name,omitempty"`
}
