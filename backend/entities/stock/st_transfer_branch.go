package stock

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)
type TransferBranch struct {
	TransferID      int                        `gorm:"column:transfer_id;primaryKey;autoIncrement" json:"transfer_id"`
	TransferNo      string                     `gorm:"column:transfer_no;size:100;uniqueIndex" json:"transfer_no"`
	TransferDate    time.Time                  `gorm:"column:transfer_date" json:"transfer_date"`
	FromBranchID    uint                       `gorm:"column:from_branch_id;not null" json:"from_branch_id"`
	FromBranch      *branchesentities.Branches `gorm:"foreignKey:FromBranchID;-:migration" json:"from_branch,omitempty"`
	ToBranchID      uint                       `gorm:"column:to_branch_id;not null" json:"to_branch_id"`
	ToBranch        *branchesentities.Branches `gorm:"foreignKey:ToBranchID;-:migration" json:"to_branch,omitempty"`
	FromWarehouseID int                        `gorm:"column:from_warehouse_id" json:"from_warehouse_id"`
	ToWarehouseID   int                        `gorm:"column:to_warehouse_id" json:"to_warehouse_id"`
	TransferStaffID int                        `gorm:"column:transfer_staff_id" json:"transfer_staff_id"`
	ApproverID      *int                       `gorm:"column:approver_id" json:"approver_id"`
	ApprovedDate    *time.Time                 `gorm:"column:approved_date" json:"approved_date"`
	Remark          string                     `gorm:"column:remark;size:500" json:"remark"`

	base.AuditModel
}

func (TransferBranch) TableName() string {
	return "st_transfer_branch"
}
