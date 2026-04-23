package departments

import (
	"time"

	"gorm.io/gorm"
)

type Departments struct {
	DepartmentID    uint           `gorm:"primaryKey;autoIncrement" json:"department_id"` // PK -> departments.department_id
	DepartmentName  string         `gorm:"size:255;not null;index" json:"department_name"`
	CompanysTypesID uint           `gorm:"not null" json:"companys_types_id"` // FK -> branches_types.Branch_Types_ID
	Remarks         string         `gorm:"size:255" json:"remarks"`
	IsActive        bool           `gorm:"not null" json:"is_active"`
	CreatedAt       time.Time      `json:"created_at"`
	UpdatedAt       time.Time      `json:"updated_at"`
	DeletedAt       gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
}

// TableName กำหนดชื่อตาราง
func (Departments) TableName() string {
	return "departments"
}
