package stock

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)

// TransferBranch โอนระหว่างสาขา (PK: transfer_id, FK: from_branch_id, to_branch_id, from_warehouse_id, to_warehouse_id, transfer_staff_id)
type TransferBranch struct {
	TransferID      int                        `gorm:"column:transfer_id;primaryKey;autoIncrement" json:"transfer_id"` // PK -> st_transfer_branch.transfer_id
	TransferNo      string                     `gorm:"column:transfer_no;size:100;uniqueIndex" json:"transfer_no"`
	TransferDate    time.Time                  `gorm:"column:transfer_date" json:"transfer_date"`
	FromBranchID    uint                       `gorm:"column:from_branch_id;not null;foreignKey:FromBranchID;references:BranchID" json:"from_branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	FromBranch      *branchesentities.Branches `gorm:"foreignKey:FromBranchID;references:BranchID" json:"from_branch,omitempty"`
	ToBranchID      uint                       `gorm:"column:to_branch_id;not null;foreignKey:ToBranchID;references:BranchID" json:"to_branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	ToBranch        *branchesentities.Branches `gorm:"foreignKey:ToBranchID;references:BranchID" json:"to_branch,omitempty"`
	FromWarehouseID int                        `gorm:"column:from_warehouse_id" json:"from_warehouse_id"` // FK -> st_warehouse.warehousepart_id
	ToWarehouseID   int                        `gorm:"column:to_warehouse_id" json:"to_warehouse_id"`     // FK -> st_warehouse.warehousepart_id
	TransferStaffID int                        `gorm:"column:transfer_staff_id" json:"transfer_staff_id"` // FK -> ac_accounts.AccID
	ApproverID      *int                       `gorm:"column:approver_id" json:"approver_id"`             // FK -> ac_accounts.AccID
	ApprovedDate    *time.Time                 `gorm:"column:approved_date" json:"approved_date"`
	Remark          string                     `gorm:"column:remark;size:500" json:"remark"`

	base.AuditModel
}

func (TransferBranch) TableName() string {
	return "st_transfer_branch"
}
