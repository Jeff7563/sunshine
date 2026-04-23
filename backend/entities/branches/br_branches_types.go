package branches

import (
	"time"

	"gorm.io/gorm"
)

type Branches_types struct {
	Branch_Types_ID uint           `gorm:"primaryKey;autoIncrement" json:"branch_types_id"` // PK -> branches_types.Branch_Types_ID
	BranchName      string         `gorm:"size:255;not null;index" json:"branch_name"`
	CreatedAt       time.Time      `json:"created_at"`
	UpdatedAt       time.Time      `json:"updated_at"`
	DeletedAt       gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
}

// TableName กำหนดชื่อตาราง
func (Branches_types) TableName() string {
	return "branches_types"
}
