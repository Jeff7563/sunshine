package spareparts

import (
	base "sunshine/entities/base"
)
type InventoryAdjustSPItem struct {
	ItemID           int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`
	AdjustID         int     `gorm:"column:adjust_id;foreignKey:AdjustID;references:AdjustID;index" json:"adjust_id"`
	ProductID        string  `gorm:"column:product_id;size:100" json:"product_id"`
	AdjustQty        float64 `gorm:"column:adjust_qty;type:decimal(15,2)" json:"adjust_qty"`
	UnitCost         float64 `gorm:"column:unit_cost;type:decimal(15,2)" json:"unit_cost"`
	TotalAdjustValue float64 `gorm:"column:total_adjust_value;type:decimal(15,2)" json:"total_adjust_value"`
	base.AuditModel
}

func (InventoryAdjustSPItem) TableName() string {
	return "sp_inventory_adjust_items"
}

func InventoryAdjustSPItemModel() interface{} {
	return &InventoryAdjustSPItem{}
}
