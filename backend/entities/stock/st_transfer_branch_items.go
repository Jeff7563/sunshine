package stock

import base "sunshine/entities/base"
type TransferBranchItem struct {
	ItemID         int    `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`
	TransferID     int    `gorm:"column:transfer_id;foreignKey:TransferID;references:TransferID" json:"transfer_id"`
	StockID        int    `gorm:"column:stock_id" json:"stock_id"`
	TransferStatus string `gorm:"column:transfer_status;size:100" json:"transfer_status"`
	base.AuditModel
}

func (TransferBranchItem) TableName() string {
	return "st_transfer_branch_items"
}
