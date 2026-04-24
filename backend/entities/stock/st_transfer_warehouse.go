package stock

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)
type TransferWarehouse struct {
	TransferID      int                        `gorm:"column:transfer_id;primaryKey;autoIncrement" json:"transfer_id"`
	TransferNo      string                     `gorm:"column:transfer_no;size:100;uniqueIndex" json:"transfer_no"`
	TransferDate    time.Time                  `gorm:"column:transfer_date" json:"transfer_date"`
	FromWarehouseID int                        `gorm:"column:from_warehouse_id" json:"from_warehouse_id"`
	ToWarehouseID   int                        `gorm:"column:to_warehouse_id" json:"to_warehouse_id"`
	BranchID        uint                       `gorm:"column:branch_id;not null" json:"branch_id"`
	Branch          *branchesentities.Branches `gorm:"foreignKey:BranchID;-:migration" json:"branch,omitempty"`
	TransferStaffID int                        `gorm:"column:transfer_staff_id" json:"transfer_staff_id"`
	Remark          string                     `gorm:"column:remark;size:500" json:"remark"`

	base.AuditModel
}

func (TransferWarehouse) TableName() string {
	return "st_transfer_warehouse"
}
