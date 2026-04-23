package spareparts

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)

// TransferBranchSP Header (โอนอะไหล่ระหว่างสาขา)
type TransferBranchSP struct {
	TransferID   int                        `gorm:"column:transfer_id;primaryKey;autoIncrement" json:"transfer_id"` // PK -> sp_transfer_branch.transfer_id
	TransferNo   string                     `gorm:"column:transfer_no;size:50;uniqueIndex" json:"transfer_no"`
	FromBranchID uint                       `gorm:"column:from_branch_id;not null;foreignKey:FromBranchID;references:BranchID" json:"from_branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	FromBranch   *branchesentities.Branches `gorm:"foreignKey:FromBranchID;references:BranchID" json:"from_branch,omitempty"`
	ToBranchID   uint                       `gorm:"column:to_branch_id;not null;foreignKey:ToBranchID;references:BranchID" json:"to_branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	ToBranch     *branchesentities.Branches `gorm:"foreignKey:ToBranchID;references:BranchID" json:"to_branch,omitempty"`
	WarehouseID  int                        `gorm:"column:warehouse_id" json:"warehouse_id"` // FK -> st_warehouse.warehousepart_id
	TransferDate time.Time                  `gorm:"column:transfer_date" json:"transfer_date"`
	CreatedBy    int                        `gorm:"column:created_by" json:"created_by"`   // FK -> ac_accounts.AccID
	ApproverID   int                        `gorm:"column:approver_id" json:"approver_id"` // FK -> ac_accounts.AccID
	base.AuditModel
}

func (TransferBranchSP) TableName() string {
	return "sp_transfer_branch"
}
