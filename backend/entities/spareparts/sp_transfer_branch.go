package spareparts

import (
	base "sunshine/entities/base"
	"time"
)

// TransferBranchSP Header (โอนอะไหล่ระหว่างสาขา)
type TransferBranchSP struct {
	TransferID   int       `gorm:"column:transfer_id;primaryKey;autoIncrement" json:"transfer_id"` // PK -> sp_transfer_branch.transfer_id
	TransferNo   string    `gorm:"column:transfer_no;size:50;uniqueIndex" json:"transfer_no"`
	FromBranchID int       `gorm:"column:from_branch_id" json:"from_branch_id"` // FK -> branches.BranchID
	ToBranchID   int       `gorm:"column:to_branch_id" json:"to_branch_id"`     // FK -> branches.BranchID
	WarehouseID  int       `gorm:"column:warehouse_id" json:"warehouse_id"`     // FK -> st_warehouse.warehousepart_id
	TransferDate time.Time `gorm:"column:transfer_date" json:"transfer_date"`
	CreatedBy    int       `gorm:"column:created_by" json:"created_by"`   // FK -> ac_accounts.AccID
	ApproverID   int       `gorm:"column:approver_id" json:"approver_id"` // FK -> ac_accounts.AccID
	base.AuditModel
}

func (TransferBranchSP) TableName() string {
	return "sp_transfer_branch"
}

// TransferBranchSPItem Detail
type TransferBranchSPItem struct {
	ItemID         int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"` // PK -> sp_transfer_branch_items.item_id
	TransferID     int     `gorm:"column:transfer_id;index" json:"transfer_id"`            // FK -> sp_transfer_branch.transfer_id
	ProductID      string  `gorm:"column:product_id;size:100" json:"product_id"`           // FK -> pd_products.product_id
	QtyTransfer    float64 `gorm:"column:qty_transfer;type:decimal(15,2)" json:"qty_transfer"`
	UnitValue      float64 `gorm:"column:unit_value;type:decimal(15,2)" json:"unit_value"`
	TotalValue     float64 `gorm:"column:total_value;type:decimal(15,2)" json:"total_value"`
	TransferStatus string  `gorm:"column:transfer_status;size:50" json:"transfer_status"`
	base.AuditModel
}

func (TransferBranchSPItem) TableName() string {
	return "sp_transfer_branch_items"
}
