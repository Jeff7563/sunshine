package products

import base "sunshine/entities/base"

// ProductBrand ยี่ห้อสินค้า (PK: brand_id, FK: category_id)
type ProductBrand struct {
	BrandID    int              `gorm:"column:brand_id;primaryKey;autoIncrement" json:"brand_id"` // PK: รหัสยี่ห้อ
	CategoryID int              `gorm:"column:category_id" json:"category_id" binding:"required"` // FK -> pd_product_categories.category_id
	Category   *ProductCategory `gorm:"foreignKey:CategoryID" json:"category,omitempty"`
	BrandCode  string           `gorm:"column:brand_code;size:50;uniqueIndex" json:"brand_code" binding:"required,max=50"`
	BrandName  string           `gorm:"column:brand_name;size:255;not null" json:"brand_name" binding:"required,min=2,max=255"`
	IsActive   bool             `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (ProductBrand) TableName() string {
	return "pd_product_brands"
}
