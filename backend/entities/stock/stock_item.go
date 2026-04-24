package stock

import (
	base "sunshine/entities/base"
	"time"
)

// StockItem รายการสินค้าคงคลัง (PK: stock_id, FK: warehouse_id, product_id)
type StockItem struct {
	StockID     int        `gorm:"column:stock_id;primaryKey;autoIncrement" json:"stock_id"` // PK: รหัสรายการสต็อก
	ProductID   string     `gorm:"column:product_id" json:"product_id"`                      // FK -> pd_products.product_id
	WarehouseID int        `gorm:"column:warehouse_id" json:"warehouse_id"`                  // FK -> st_warehouse.warehousepart_id
	Warehouse   *Warehouse `gorm:"foreignKey:WarehouseID" json:"warehouse,omitempty"`
	StatusID    int        `gorm:"column:status_id" json:"status_id"` // FK -> st_status.status_id

	// Fields for Vehicles
	EngineNo         string `gorm:"column:engine_no;size:255;index" json:"engine_no" binding:"max=255"`
	ChassisNumber    string `gorm:"column:chassis_number;size:255;index" json:"chassis_number" binding:"max=255"`
	CurrentCondition string `gorm:"column:current_condition;size:50" json:"current_condition" binding:"max=50"`
	CurrentGrade     string `gorm:"column:current_grade;size:50" json:"current_grade" binding:"max=50"`

	// Fields for General Products / Compatibility
	ItemCode string `gorm:"column:item_code;size:100" json:"item_code" binding:"max=100"`
	ItemName string `gorm:"column:item_name;size:500" json:"item_name" binding:"max=500"`
	Quantity int    `gorm:"column:quantity;default:1" json:"quantity" binding:"min=0"`

	IsSold      bool      `gorm:"column:is_sold;default:false" json:"is_sold"`
	CreatedDate time.Time `gorm:"column:created_date;autoCreateTime" json:"created_date"`
	base.AuditModel
}

func (StockItem) TableName() string {
	return "st_stock_items"
}
