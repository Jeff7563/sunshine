package spareparts

import (
	base "sunshine/entities/base"
	"time"
)

// PickingSP Header (เบิก/ขายอะไหล่)
type PickingSP struct {
	PickingID     int       `gorm:"column:picking_id;primaryKey;autoIncrement" json:"picking_id"` // PK -> sp_picking.picking_id
	SaleTypeGroup string    `gorm:"column:sale_type_group;size:50" json:"sale_type_group"`
	BranchID      int       `gorm:"column:branch_id" json:"branch_id"` // FK -> branches.BranchID
	PickingDate   time.Time `gorm:"column:picking_date" json:"picking_date"`
	SalePersonID  int       `gorm:"column:sale_person_id" json:"sale_person_id"` // FK -> ac_accounts.AccID
	CustomerID    int       `gorm:"column:customer_id" json:"customer_id"`       // FK -> customer master (external table)
	VatRate       float64   `gorm:"column:vat_rate;type:decimal(5,2)" json:"vat_rate"`
	DiscountRate  float64   `gorm:"column:discount_rate;type:decimal(5,2)" json:"discount_rate"`
	SaleLevel     int       `gorm:"column:sale_level" json:"sale_level"`
	VatType       string    `gorm:"column:vat_type;size:20" json:"vat_type"`
	Remark        string    `gorm:"column:remark;type:text" json:"remark"`
	base.AuditModel
}

func (PickingSP) TableName() string {
	return "sp_picking"
}

// PickingSPItem Detail
type PickingSPItem struct {
	ItemID       int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"` // PK -> sp_picking_items.item_id
	PickingID    int     `gorm:"column:picking_id;index" json:"picking_id"`              // FK -> sp_picking.picking_id
	ProductID    string  `gorm:"column:product_id;size:100" json:"product_id"`           // FK -> pd_products.product_id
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
