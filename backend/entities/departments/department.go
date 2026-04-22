package departments

import "gorm.io/gorm"

type Departments struct {
	DepartmentID    uint   `gorm:"primaryKey;autoIncrement" json:"department_id"`
	DepartmentName  string `gorm:"size:255;not null;index" json:"department_name"`
	CompanysTypesID uint   `gorm:"not null" json:"companys_types_id"`
	Remarks         string `gorm:"size:255" json:"remarks"`
	IsActive        bool   `gorm:"not null" json:"is_active"`
	gorm.Model
}

// TableName กำหนดชื่อตาราง
func (Departments) TableName() string {
	return "departments"
}
