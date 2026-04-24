package products

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
)
type ProductBranch struct {
	ID                uint                       `gorm:"primaryKey" json:"id"`
	CategoryID        int                        `gorm:"column:category_id" json:"category_id" binding:"required"`
	BranchID          uint                       `gorm:"column:branch_id" json:"branch_id" binding:"required"`
	Branch            *branchesentities.Branches `gorm:"foreignKey:BranchID;-:migration" json:"branch,omitempty"`
	ProductID         string                     `gorm:"column:product_id;size:100" json:"product_id" binding:"required,max=100"`
	ProductNameTH     string                     `gorm:"column:product_name_th;size:500" json:"product_name_th" binding:"max=500"`
	ProductGroup      int                        `gorm:"column:product_group" json:"product_group" binding:"required"`
	WarehousepartName string                     `gorm:"column:warehousepart_name;size:255" json:"warehousepart_name"`
	Storage1          string                     `gorm:"column:storage1;size:100" json:"storage1"`
	Storage2          string                     `gorm:"column:storage2;size:100" json:"storage2"`
	Storage3          string                     `gorm:"column:storage3;size:100" json:"storage3"`
	base.AuditModel
}

func (ProductBranch) TableName() string {
	return "pd_product_branches"
}
