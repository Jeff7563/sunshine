package branches

import "gorm.io/gorm"

type Branches_types struct {
	Branch_Types_ID uint   `gorm:"primaryKey;autoIncrement" json:"branch_types_id"`
	BranchName      string `gorm:"size:255;not null;index" json:"branch_name"`
	gorm.Model
}

// TableName กำหนดชื่อตาราง
func (Branches_types) TableName() string {
	return "branches_types"
}
