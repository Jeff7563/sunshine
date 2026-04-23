package stock

import base "sunshine/entities/base"

// TransferReceivingItem รายการรับโอน (PK: item_id, FK: receiving_id, stock_id)
type TransferReceivingItem struct {
	ItemID         int    `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`                                // PK -> st_transfer_receiving_items.item_id
	ReceivingID    int    `gorm:"column:receiving_id;foreignKey:ReceivingID;references:ReceivingID" json:"receiving_id"` // FK -> st_transfer_receiving.receiving_id
	StockID        int    `gorm:"column:stock_id" json:"stock_id"`                                                       // FK -> st_stock_items.stock_id
	TransferStatus string `gorm:"column:transfer_status;size:100" json:"transfer_status"`
	AgingDays      int    `gorm:"column:aging_days" json:"aging_days"`
	base.AuditModel
}

func (TransferReceivingItem) TableName() string {
	return "st_transfer_receiving_items"
}
