package branches

import (
	"time"

	"gorm.io/gorm"
)

type Branches struct {
	BranchID            uint           `gorm:"primaryKey;autoIncrement" json:"branch_id"` // PK -> branches.BranchID
	BranchName          string         `gorm:"size:255;not null;index" json:"branch_name"`
	Address             string         `gorm:"size:255" json:"address"`
	CompanysTypesID     uint           `gorm:"not null" json:"companys_types_id"` // FK -> branches_types.Branch_Types_ID
	CompanysName        string         `gorm:"size:255;not null" json:"companys_name"`
	Branch_Order        uint           `gorm:"not null" json:"branch_order"`
	Branches_Code       string         `gorm:"size:255;not null;index" json:"branches_code"`
	Branches_Code_Short string         `gorm:"size:255;not null;index" json:"branches_code_short"`
	ProvinceID          uint           `gorm:"not null" json:"province_id"` // FK -> province master (external table)
	Phone_Number        string         `gorm:"size:20" json:"phone_number"`
	Email               string         `gorm:"size:255" json:"email"`
	IsActive            bool           `gorm:"not null" json:"is_active"`
	CreatedAt           time.Time      `json:"created_at"`
	UpdatedAt           time.Time      `json:"updated_at"`
	DeletedAt           gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
}

// TableName กำหนดชื่อตาราง
func (Branches) TableName() string {
	return "branches"
}
