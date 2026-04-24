package spareparts

import (
	base "sunshine/entities/base"
)

// InventoryAdjustSPItem Detail (PK: item_id, FK: adjust_id)
type InventoryAdjustSPItem struct {
	ItemID           int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`                          // PK -> sp_inventory_adjust_items.item_id
	AdjustID         int     `gorm:"column:adjust_id;foreignKey:AdjustID;references:AdjustID;index" json:"adjust_id"` // FK -> sp_inventory_adjust.adjust_id
	ProductID        string  `gorm:"column:product_id;size:100" json:"product_id"`                                    // FK -> pd_products.product_id
	AdjustQty        float64 `gorm:"column:adjust_qty;type:decimal(15,2)" json:"adjust_qty"`
	UnitCost         float64 `gorm:"column:unit_cost;type:decimal(15,2)" json:"unit_cost"`
	TotalAdjustValue float64 `gorm:"column:total_adjust_value;type:decimal(15,2)" json:"total_adjust_value"`
	base.AuditModel
}

func (InventoryAdjustSPItem) TableName() string {
	return "sp_inventory_adjust_items"
}
