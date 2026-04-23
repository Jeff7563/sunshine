package spareparts

import (
	base "sunshine/entities/base"
)

// PickingSPItem Detail (PK: item_id, FK: picking_id)
type PickingSPItem struct {
	ItemID       int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`                              // PK -> sp_picking_items.item_id
	PickingID    int     `gorm:"column:picking_id;foreignKey:PickingID;references:PickingID;index" json:"picking_id"` // FK -> sp_picking.picking_id
	ProductID    string  `gorm:"column:product_id;size:100" json:"product_id"`                                        // FK -> pd_products.product_id
	OrderQty     float64 `gorm:"column:order_qty;type:decimal(15,2)" json:"order_qty"`
	ReceiveQty   float64 `gorm:"column:receive_qty;type:decimal(15,2)" json:"receive_qty"`
	NetQty       float64 `gorm:"column:net_qty;type:decimal(15,2)" json:"net_qty"`
	BackOrderQty float64 `gorm:"column:back_order_qty;type:decimal(15,2)" json:"back_order_qty"`
	IsFree       bool    `gorm:"column:is_free" json:"is_free"`
	UnitPrice    float64 `gorm:"column:unit_price;type:decimal(15,2)" json:"unit_price"`
	Discount1    float64 `gorm:"column:discount_1;type:decimal(15,2)" json:"discount_1"`
	Discount2    float64 `gorm:"column:discount_2;type:decimal(15,2)" json:"discount_2"`
	Discount3    float64 `gorm:"column:discount_3;type:decimal(15,2)" json:"discount_3"`
	NetPrice     float64 `gorm:"column:net_price;type:decimal(15,2)" json:"net_price"`
	TotalPrice   float64 `gorm:"column:total_price;type:decimal(15,2)" json:"total_price"`
	base.AuditModel
}

func (PickingSPItem) TableName() string {
	return "sp_picking_items"
}
