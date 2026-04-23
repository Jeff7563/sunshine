package stock

import base "sunshine/entities/base"

// TransferWarehouseItem รายการโอนคลัง (PK: item_id, FK: transfer_id, stock_id)
type TransferWarehouseItem struct {
	ItemID     int `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`                            // PK -> st_transfer_warehouse_items.item_id
	TransferID int `gorm:"column:transfer_id;foreignKey:TransferID;references:TransferID" json:"transfer_id"` // FK -> st_transfer_warehouse.transfer_id
	StockID    int `gorm:"column:stock_id" json:"stock_id"`                                                   // FK -> st_stock_items.stock_id
	base.AuditModel
}

func (TransferWarehouseItem) TableName() string {
	return "st_transfer_warehouse_items"
}
