package products

import base "sunshine/entities/base"
type ProductPattern struct {
	DesignID    int           `gorm:"column:design_id;primaryKey;autoIncrement" json:"design_id"`
	BrandID     int           `gorm:"column:brand_id" json:"brand_id" binding:"required"`
	Brand       *ProductBrand `gorm:"foreignKey:BrandID" json:"brand,omitempty"`
	ModelID     int           `gorm:"column:model_id" json:"model_id" binding:"required"`
	Model       *ProductModel `gorm:"foreignKey:ModelID" json:"model,omitempty"`
	Description string        `gorm:"column:description;size:500" json:"description"`
	IsActive    bool          `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (ProductPattern) TableName() string {
	return "pd_product_patterns"
}
