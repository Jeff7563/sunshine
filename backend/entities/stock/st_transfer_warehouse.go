package stock

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)

// TransferWarehouse โอนระหว่างคลัง (PK: transfer_id, FK: from_warehouse_id, to_warehouse_id, branch_id, transfer_staff_id)
type TransferWarehouse struct {
	TransferID      int                        `gorm:"column:transfer_id;primaryKey;autoIncrement" json:"transfer_id"` // PK -> st_transfer_warehouse.transfer_id
	TransferNo      string                     `gorm:"column:transfer_no;size:100;uniqueIndex" json:"transfer_no"`
	TransferDate    time.Time                  `gorm:"column:transfer_date" json:"transfer_date"`
	FromWarehouseID int                        `gorm:"column:from_warehouse_id" json:"from_warehouse_id"`                                  // FK -> st_warehouse.warehousepart_id
	ToWarehouseID   int                        `gorm:"column:to_warehouse_id" json:"to_warehouse_id"`                                      // FK -> st_warehouse.warehousepart_id
	BranchID        uint                       `gorm:"column:branch_id;not null;foreignKey:BranchID;references:BranchID" json:"branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	Branch          *branchesentities.Branches `gorm:"foreignKey:BranchID;references:BranchID" json:"branch,omitempty"`
	TransferStaffID int                        `gorm:"column:transfer_staff_id" json:"transfer_staff_id"` // FK -> ac_accounts.AccID
	Remark          string                     `gorm:"column:remark;size:500" json:"remark"`

	base.AuditModel
}

func (TransferWarehouse) TableName() string {
	return "st_transfer_warehouse"
}
