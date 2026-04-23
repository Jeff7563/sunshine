package spareparts

import (
	base "sunshine/entities/base"
	"time"
)

// InventoryAdjustSP Header (ปรับปรุงสต็อกอะไหล่)
type InventoryAdjustSP struct {
	AdjustID     int       `gorm:"column:adjust_id;primaryKey;autoIncrement" json:"adjust_id"` // PK -> sp_inventory_adjust.adjust_id
	AdjustNo     string    `gorm:"column:adjust_no;size:50;uniqueIndex" json:"adjust_no"`
	BranchID     int       `gorm:"column:branch_id" json:"branch_id"` // FK -> branches.BranchID
	AdjustDate   time.Time `gorm:"column:adjust_date" json:"adjust_date"`
	EmpID        int       `gorm:"column:emp_id" json:"emp_id"` // FK -> ac_accounts.AccID
	AdjustReason string    `gorm:"column:adjust_reason;type:text" json:"adjust_reason"`
	base.AuditModel
}

func (InventoryAdjustSP) TableName() string {
	return "sp_inventory_adjust"
}

// InventoryAdjustSPItem Detail
type InventoryAdjustSPItem struct {
	ItemID           int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"` // PK -> sp_inventory_adjust_items.item_id
	AdjustID         int     `gorm:"column:adjust_id;index" json:"adjust_id"`                // FK -> sp_inventory_adjust.adjust_id
	ProductID        string  `gorm:"column:product_id;size:100" json:"product_id"`           // FK -> pd_products.product_id
	AdjustQty        float64 `gorm:"column:adjust_qty;type:decimal(15,2)" json:"adjust_qty"`
	UnitCost         float64 `gorm:"column:unit_cost;type:decimal(15,2)" json:"unit_cost"`
	TotalAdjustValue float64 `gorm:"column:total_adjust_value;type:decimal(15,2)" json:"total_adjust_value"`
	base.AuditModel
}

func (InventoryAdjustSPItem) TableName() string {
	return "sp_inventory_adjust_items"
}
