package spareparts

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)
type InventoryAdjustSP struct {
	AdjustID     int                        `gorm:"column:adjust_id;primaryKey;autoIncrement" json:"adjust_id"`
	AdjustNo     string                     `gorm:"column:adjust_no;size:50;uniqueIndex" json:"adjust_no"`
	BranchID     uint                       `gorm:"column:branch_id;not null" json:"branch_id"`
	Branch       *branchesentities.Branches `gorm:"foreignKey:BranchID;-:migration" json:"branch,omitempty"`
	AdjustDate   time.Time                  `gorm:"column:adjust_date" json:"adjust_date"`
	EmpID        int                        `gorm:"column:emp_id" json:"emp_id"`
	AdjustReason string                     `gorm:"column:adjust_reason;type:text" json:"adjust_reason"`
	base.AuditModel
}

func (InventoryAdjustSP) TableName() string {
	return "sp_inventory_adjust"
}
