package spareparts

import (
	base "sunshine/entities/base"
)
type TransferBranchSPItem struct {
	ItemID         int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`
	TransferID     int     `gorm:"column:transfer_id;foreignKey:TransferID;references:TransferID;index" json:"transfer_id"`
	ProductID      string  `gorm:"column:product_id;size:100" json:"product_id"`
	QtyTransfer    float64 `gorm:"column:qty_transfer;type:decimal(15,2)" json:"qty_transfer"`
	UnitValue      float64 `gorm:"column:unit_value;type:decimal(15,2)" json:"unit_value"`
	TotalValue     float64 `gorm:"column:total_value;type:decimal(15,2)" json:"total_value"`
	TransferStatus string  `gorm:"column:transfer_status;size:50" json:"transfer_status"`
	base.AuditModel
}

func (TransferBranchSPItem) TableName() string {
	return "sp_transfer_branch_items"
}

func TransferBranchSPItemModel() interface{} {
	return &TransferBranchSPItem{}
}
