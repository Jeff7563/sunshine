package stock

import base "sunshine/entities/base"

// TransferBranchItem รายการโอนสาขา (PK: item_id, FK: transfer_id, stock_id)
type TransferBranchItem struct {
	ItemID         int    `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`                            // PK -> st_transfer_branch_items.item_id
	TransferID     int    `gorm:"column:transfer_id;foreignKey:TransferID;references:TransferID" json:"transfer_id"` // FK -> st_transfer_branch.transfer_id
	StockID        int    `gorm:"column:stock_id" json:"stock_id"`                                                   // FK -> st_stock_items.stock_id
	TransferStatus string `gorm:"column:transfer_status;size:100" json:"transfer_status"`
	base.AuditModel
}

func (TransferBranchItem) TableName() string {
	return "st_transfer_branch_items"
}
