package stock

import base "sunshine/entities/base"
type TransferWarehouseItem struct {
	ItemID     int `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`
	TransferID int `gorm:"column:transfer_id;foreignKey:TransferID;references:TransferID" json:"transfer_id"`
	StockID    int `gorm:"column:stock_id" json:"stock_id"`
	base.AuditModel
}

func (TransferWarehouseItem) TableName() string {
	return "st_transfer_warehouse_items"
}
