package stock

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
)

// Warehouse คลังสินค้า (PK: warehousepart_id, FK: branch_id)
type Warehouse struct {
	WarehouseID   int                        `gorm:"column:warehousepart_id;primaryKey;autoIncrement" json:"warehouse_id"` // PK
	WarehouseName string                     `gorm:"column:warehousepart_name;size:255;not null" json:"warehouse_name" binding:"required,min=2,max=255"`
	BranchID      uint                       `gorm:"column:branch_id;not null" json:"branch_id" binding:"required"` // FK -> branches.branch_id (must be uint to match Branches.BranchID type)
	Branch        *branchesentities.Branches `gorm:"foreignKey:BranchID;references:BranchID" json:"branch,omitempty"`
	IsActive      bool                       `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (Warehouse) TableName() string {
	return "st_warehouse"
}
