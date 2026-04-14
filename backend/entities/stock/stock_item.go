package entities

import base "sunshine/entities/base"

// StockItem แทนข้อมูลสินค้าในคลัง
type StockItem struct {
	StockID     int        `gorm:"column:StockID;primaryKey" json:"stock_id"`
	WarehouseID int        `gorm:"column:WarehouseID;not null;index" json:"warehouse_id"`
	Warehouse   *Warehouse `gorm:"foreignKey:WarehouseID;references:WarehouseID" json:"warehouse,omitempty"`
	ItemCode    string     `gorm:"column:ItemCode;size:100;index" json:"item_code"`
	ItemName    string     `gorm:"column:ItemName;size:255;not null" json:"item_name"`
	Quantity    int        `gorm:"column:Quantity;default:0" json:"quantity"`
	Unit        string     `gorm:"column:Unit;size:50" json:"unit"`
	CostPrice   float64    `gorm:"column:CostPrice;type:decimal(15,2);default:0" json:"cost_price"`
	SellPrice   float64    `gorm:"column:SellPrice;type:decimal(15,2);default:0" json:"sell_price"`
	Description string     `gorm:"column:Description;size:500" json:"description"`
	IsActive    bool       `gorm:"column:IsActive;default:true" json:"is_active"`
	base.AuditModel
}

// TableName กำหนดชื่อตาราง stock
func (StockItem) TableName() string {
	return "st_stock_items"
}
