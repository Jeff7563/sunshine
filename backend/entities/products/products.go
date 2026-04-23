package products

import base "sunshine/entities/base"

// Product สินค้าหลัก (PK: product_id, FK: product_group, brand_id)
type Product struct {
	ProductID        string        `gorm:"column:product_id;primaryKey;size:100" json:"product_id" binding:"required,max=100"` // PK: รหัสสินค้า
	ProductNameTH    string        `gorm:"column:product_name_th;size:500;not null" json:"product_name_th" binding:"required,max=500"`
	ProductGroup     int           `gorm:"column:product_group;foreignKey:ProductGroup;references:GroupID" json:"product_group" binding:"required"` // FK -> pd_product_groups.group_id
	Group            *ProductGroup `gorm:"foreignKey:ProductGroup;references:GroupID" json:"group,omitempty"`
	BrandID          int           `gorm:"column:brand_id;foreignKey:BrandID;references:BrandID" json:"brand_id" binding:"required"` // FK -> pd_product_brands.brand_id
	Brand            *ProductBrand `gorm:"foreignKey:BrandID;references:BrandID" json:"brand,omitempty"`
	UnitTH           string        `gorm:"column:unit_th;size:100" json:"unit_th" binding:"max=100"`
	CompatibleModels string        `gorm:"column:compatible_models;type:text" json:"compatible_models"`
	SubstituteID     string        `gorm:"column:substitute_id;size:100" json:"substitute_id" binding:"max=100"`
	StandardCost     float64       `gorm:"column:standard_cost;type:decimal(15,2)" json:"standard_cost" binding:"min=0"`
	PriceLevel1      float64       `gorm:"column:price_level_1;type:decimal(15,2)" json:"price_level_1" binding:"min=0"`
	PriceLevel2      float64       `gorm:"column:price_level_2;type:decimal(15,2)" json:"price_level_2" binding:"min=0"`
	PriceLevel3      float64       `gorm:"column:price_level_3;type:decimal(15,2)" json:"price_level_3" binding:"min=0"`
	MinStock         float64       `gorm:"column:min_stock;type:decimal(15,2)" json:"min_stock" binding:"min=0"`
	MaxStock         float64       `gorm:"column:max_stock;type:decimal(15,2)" json:"max_stock" binding:"min=0"`
	IsConsumable     bool          `gorm:"column:is_consumable;type:boolean" json:"is_consumable"`
	IsNetPrice       bool          `gorm:"column:is_net_price;type:boolean" json:"is_net_price"`
	IsDiscontinued   bool          `gorm:"column:is_discontinued;type:boolean" json:"is_discontinued"`
	IsActive         bool          `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (Product) TableName() string {
	return "pd_products"
}
