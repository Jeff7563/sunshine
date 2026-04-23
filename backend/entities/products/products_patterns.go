package products

import base "sunshine/entities/base"

// ProductPattern ลวดลายสินค้า (PK: design_id, FK: brand_id, model_id)
type ProductPattern struct {
	DesignID    int           `gorm:"column:design_id;primaryKey;autoIncrement" json:"design_id"` // PK: รหัสลวดลาย
	BrandID     int           `gorm:"column:brand_id" json:"brand_id" binding:"required"`         // FK -> pd_product_brands.brand_id
	Brand       *ProductBrand `gorm:"foreignKey:BrandID" json:"brand,omitempty"`
	ModelID     int           `gorm:"column:model_id" json:"model_id" binding:"required"` // FK -> pd_products_models.model_id
	Model       *ProductModel `gorm:"foreignKey:ModelID" json:"model,omitempty"`
	Description string        `gorm:"column:description;size:500" json:"description"`
	IsActive    bool          `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (ProductPattern) TableName() string {
	return "pd_product_patterns"
}
