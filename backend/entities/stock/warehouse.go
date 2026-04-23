package stock

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
)

// Warehouse คลังสินค้า (PK: warehousepart_id, FK: branch_id)
type Warehouse struct {
	WarehouseID   int                        `gorm:"column:warehousepart_id;primaryKey;autoIncrement" json:"warehouse_id"` // PK
	WarehouseName string                     `gorm:"column:warehousepart_name;size:255;not null" json:"warehouse_name" binding:"required,min=2,max=255"`
	BranchID      int                        `gorm:"column:branch_id" json:"branch_id" binding:"required"` // FK -> br_branches.BranchID
	Branch        *branchesentities.Branches `gorm:"foreignKey:BranchID" json:"branch,omitempty"`
	IsActive      bool                       `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (Warehouse) TableName() string {
	return "st_warehouse"
}
