package spareparts

import (
	base "sunshine/entities/base"
)
type PurchaseSPItem struct {
	ItemID      int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`
	PurchaseID  int     `gorm:"column:purchase_id;foreignKey:PurchaseID;references:PurchaseID;index" json:"purchase_id"`
	ProductID   string  `gorm:"column:product_id;size:100" json:"product_id"`
	QtyOrder    float64 `gorm:"column:qty_order;type:decimal(15,2)" json:"qty_order"`
	QtyReceive  float64 `gorm:"column:qty_receive;type:decimal(15,2)" json:"qty_receive"`
	UnitPrice   float64 `gorm:"column:unit_price;type:decimal(15,2)" json:"unit_price"`
	DiscountAmt float64 `gorm:"column:discount_amt;type:decimal(15,2)" json:"discount_amt"`
	NetAmount   float64 `gorm:"column:net_amount;type:decimal(15,2)" json:"net_amount"`
	base.AuditModel
}

func (PurchaseSPItem) TableName() string {
	return "sp_purchase_items"
}

func PurchaseSPItemModel() interface{} {
	return &PurchaseSPItem{}
}
