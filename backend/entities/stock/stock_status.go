package stock

import base "sunshine/entities/base"

type StockStatus struct {
	StatusID    int        `gorm:"column:status_id;primaryKey;autoIncrement" json:"status_id"` // PK -> st_stock_status.status_id
	StatusName  string     `gorm:"column:status_name;size:255;not null" json:"status_name"`
	WarehouseID int        `gorm:"column:warehouse_id" json:"warehouse_id"` // FK -> st_warehouse.warehousepart_id
	Warehouse   *Warehouse `gorm:"foreignKey:WarehouseID" json:"warehouse,omitempty"`
	IsActive    bool       `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (StockStatus) TableName() string {
	return "st_stock_status"
}
