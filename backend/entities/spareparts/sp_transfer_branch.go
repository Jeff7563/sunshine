package spareparts

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)
type TransferBranchSP struct {
	TransferID   int                        `gorm:"column:transfer_id;primaryKey;autoIncrement" json:"transfer_id"`
	TransferNo   string                     `gorm:"column:transfer_no;size:50;uniqueIndex" json:"transfer_no"`
	FromBranchID uint                       `gorm:"column:from_branch_id;not null" json:"from_branch_id"`
	FromBranch   *branchesentities.Branches `gorm:"foreignKey:FromBranchID;-:migration" json:"from_branch,omitempty"`
	ToBranchID   uint                       `gorm:"column:to_branch_id;not null" json:"to_branch_id"`
	ToBranch     *branchesentities.Branches `gorm:"foreignKey:ToBranchID;-:migration" json:"to_branch,omitempty"`
	WarehouseID  int                        `gorm:"column:warehouse_id" json:"warehouse_id"`
	TransferDate time.Time                  `gorm:"column:transfer_date" json:"transfer_date"`
	CreatedBy    int                        `gorm:"column:created_by" json:"created_by"`
	ApproverID   int                        `gorm:"column:approver_id" json:"approver_id"`
	base.AuditModel
}

func (TransferBranchSP) TableName() string {
	return "sp_transfer_branch"
}
