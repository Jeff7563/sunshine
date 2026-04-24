package spareparts

import (
	base "sunshine/entities/base"
)
type TransferReceiveSPItem struct {
	ItemID      int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`
	ReceiveID   int     `gorm:"column:receive_id;foreignKey:ReceiveID;references:ReceiveID;index" json:"receive_id"`
	ProductID   string  `gorm:"column:product_id;size:100" json:"product_id"`
	QtyTransfer float64 `gorm:"column:qty_transfer;type:decimal(15,2)" json:"qty_transfer"`
	UnitValue   float64 `gorm:"column:unit_value;type:decimal(15,2)" json:"unit_value"`
	TotalValue  float64 `gorm:"column:total_value;type:decimal(15,2)" json:"total_value"`
	base.AuditModel
}

func (TransferReceiveSPItem) TableName() string {
	return "sp_transfer_receive_items"
}

func TransferReceiveSPItemModel() interface{} {
	return &TransferReceiveSPItem{}
}
