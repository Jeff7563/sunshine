package spareparts

import (
	base "sunshine/entities/base"
)

// CustomerReturnSPItem Detail (PK: item_id, FK: return_id)
type CustomerReturnSPItem struct {
	ItemID         int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`                          // PK -> sp_customer_return_items.item_id
	ReturnID       int     `gorm:"column:return_id;foreignKey:ReturnID;references:ReturnID;index" json:"return_id"` // FK -> sp_customer_return.return_id
	ProductID      string  `gorm:"column:product_id;size:100" json:"product_id"`                                    // FK -> pd_products.product_id
	IsFreeGift     bool    `gorm:"column:is_free_gift" json:"is_free_gift"`
	QtyRequisition float64 `gorm:"column:qty_requisition;type:decimal(15,2)" json:"qty_requisition"`
	QtyReturn      float64 `gorm:"column:qty_return;type:decimal(15,2)" json:"qty_return"`
	base.AuditModel
}

func (CustomerReturnSPItem) TableName() string {
	return "sp_customer_return_items"
}
