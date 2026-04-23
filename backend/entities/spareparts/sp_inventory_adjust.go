package spareparts

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)

// InventoryAdjustSP Header (ปรับปรุงสต็อกอะไหล่)
type InventoryAdjustSP struct {
	AdjustID     int                        `gorm:"column:adjust_id;primaryKey;autoIncrement" json:"adjust_id"` // PK -> sp_inventory_adjust.adjust_id
	AdjustNo     string                     `gorm:"column:adjust_no;size:50;uniqueIndex" json:"adjust_no"`
	BranchID     uint                       `gorm:"column:branch_id;not null;foreignKey:BranchID;references:BranchID" json:"branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	Branch       *branchesentities.Branches `gorm:"foreignKey:BranchID;references:BranchID" json:"branch,omitempty"`
	AdjustDate   time.Time                  `gorm:"column:adjust_date" json:"adjust_date"`
	EmpID        int                        `gorm:"column:emp_id" json:"emp_id"` // FK -> ac_accounts.AccID
	AdjustReason string                     `gorm:"column:adjust_reason;type:text" json:"adjust_reason"`
	base.AuditModel
}

func (InventoryAdjustSP) TableName() string {
	return "sp_inventory_adjust"
}
