package spareparts

import (
	base "sunshine/entities/base"
)
type ReturnSPItem struct {
	ItemID     int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`
	ReturnID   int     `gorm:"column:return_id;foreignKey:ReturnID;references:ReturnID;index" json:"return_id"`
	ProductID  string  `gorm:"column:product_id;size:100" json:"product_id"`
	InvoiceNo  string  `gorm:"column:invoice_no;size:50" json:"invoice_no"`
	QtyReturn  float64 `gorm:"column:qty_return;type:decimal(15,2)" json:"qty_return"`
	UnitCost   float64 `gorm:"column:unit_cost;type:decimal(15,2)" json:"unit_cost"`
	TotalPrice float64 `gorm:"column:total_price;type:decimal(15,2)" json:"total_price"`
	base.AuditModel
}

func (ReturnSPItem) TableName() string {
	return "sp_return_vendor_items"
}

func ReturnSPItemModel() interface{} {
	return &ReturnSPItem{}
}
