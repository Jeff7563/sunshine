package entities

import base "sunshine/entities/base"

// Warehouse แทนข้อมูลคลังสินค้าในระบบ
type Warehouse struct {
	WarehouseID   int     `gorm:"column:WarehouseID;primaryKey" json:"warehouse_id"`
	BranchID      int     `gorm:"column:BranchID;not null;index" json:"branch_id"`
	Branch        *Branch `gorm:"constraint:OnUpdate:CASCADE,OnDelete:RESTRICT;" json:"branch,omitempty"`
	WarehouseCode string  `gorm:"column:WarehouseCode;size:100;uniqueIndex;not null" json:"warehouse_code"`
	WarehouseName string  `gorm:"column:WarehouseName;size:255;not null" json:"warehouse_name"`
	Location      string  `gorm:"column:Location;size:255" json:"location"`
	IsActive      bool    `gorm:"column:IsActive;default:true" json:"is_active"`
	base.AuditModel
}

// TableName กำหนดชื่อตารางคลังสินค้า
func (Warehouse) TableName() string {
	return "st_warehouses"
}
