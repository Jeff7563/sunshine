package stock

import (
	base "sunshine/entities/base"
	"time"
)

// TransferWarehouse โอนระหว่างคลัง (PK: transfer_id, FK: from_warehouse_id, to_warehouse_id, branch_id, transfer_staff_id)
type TransferWarehouse struct {
	TransferID      int       `gorm:"column:transfer_id;primaryKey;autoIncrement" json:"transfer_id"` // PK -> st_transfer_warehouse.transfer_id
	TransferNo      string    `gorm:"column:transfer_no;size:100;uniqueIndex" json:"transfer_no"`
	TransferDate    time.Time `gorm:"column:transfer_date" json:"transfer_date"`
	FromWarehouseID int       `gorm:"column:from_warehouse_id" json:"from_warehouse_id"` // FK -> st_warehouse.warehousepart_id
	ToWarehouseID   int       `gorm:"column:to_warehouse_id" json:"to_warehouse_id"`     // FK -> st_warehouse.warehousepart_id
	BranchID        int       `gorm:"column:branch_id" json:"branch_id"`                 // FK -> branches.BranchID
	TransferStaffID int       `gorm:"column:transfer_staff_id" json:"transfer_staff_id"` // FK -> ac_accounts.AccID
	Remark          string    `gorm:"column:remark;size:500" json:"remark"`

	Items []TransferWarehouseItem `gorm:"foreignKey:TransferID" json:"items,omitempty"`
	base.AuditModel
}

func (TransferWarehouse) TableName() string {
	return "st_transfer_warehouse"
}
