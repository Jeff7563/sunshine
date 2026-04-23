package products

import base "sunshine/entities/base"

// ProductModel รุ่นสินค้า (PK: model_id, FK: brand_id)
type ProductModel struct {
	ModelID   int           `gorm:"column:model_id;primaryKey;autoIncrement" json:"model_id"` // PK
	ModelName string        `gorm:"column:model_name;size:255;not null" json:"model_name" binding:"required,min=2,max=255"`
	BrandID   int           `gorm:"column:brand_id" json:"brand_id" binding:"required"` // FK -> pd_product_brands.brand_id
	Brand     *ProductBrand `gorm:"foreignKey:BrandID" json:"brand,omitempty"`
	ModelYear int           `gorm:"column:model_year" json:"model_year" binding:"min=1900,max=2100"`
	Remark    string        `gorm:"column:remark;size:500" json:"remark" binding:"max=500"`
	IsActive  bool          `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (ProductModel) TableName() string {
	return "pd_product_models"
}
