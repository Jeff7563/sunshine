package products

import base "sunshine/entities/base"

// ProductStandardPrice ราคามาตรฐานสินค้า (PK: price_config_id, FK: cond_id, brand_id, model_id, sub_model_id, design_id, color_id, size_id)
type ProductStandardPrice struct {
	PriceConfigID  int               `gorm:"column:price_config_id;primaryKey;autoIncrement" json:"price_config_id"` // PK: รหัสการตั้งราคา
	CondID         int               `gorm:"column:cond_id" json:"cond_id" binding:"required"`                       // FK -> pd_vehicle_conditions.cond_id
	Condition      *VehicleCondition `gorm:"foreignKey:CondID" json:"condition,omitempty"`
	BrandID        int               `gorm:"column:brand_id" json:"brand_id" binding:"required"` // FK -> pd_product_brands.brand_id
	Brand          *ProductBrand     `gorm:"foreignKey:BrandID" json:"brand,omitempty"`
	ModelID        int               `gorm:"column:model_id" json:"model_id" binding:"required"` // FK -> pd_products_models.model_id
	Model          *ProductModel     `gorm:"foreignKey:ModelID" json:"model,omitempty"`
	SubModelID     int               `gorm:"column:sub_model_id" json:"sub_model_id"` // FK -> pd_product_sub_models.sub_model_id
	SubModel       *ProductSubModel  `gorm:"foreignKey:SubModelID" json:"sub_model,omitempty"`
	DesignID       int               `gorm:"column:design_id" json:"design_id"` // FK -> pd_product_patterns.design_id
	Design         *ProductPattern   `gorm:"foreignKey:DesignID" json:"design,omitempty"`
	ColorID        int               `gorm:"column:color_id" json:"color_id"` // FK -> pd_product_colors.color_id
	Color          *ProductColor     `gorm:"foreignKey:ColorID" json:"color,omitempty"`
	SizeID         int               `gorm:"column:size_id" json:"size_id"` // FK -> pd_engine_sizes.size_id
	Size           *EngineSize       `gorm:"foreignKey:SizeID" json:"size,omitempty"`
	CostExcludeVat float64           `gorm:"column:cost_exclude_vat;type:decimal(15,2)" json:"cost_exclude_vat"`
	SaleIncludeVat float64           `gorm:"column:sale_include_vat;type:decimal(15,2)" json:"sale_include_vat"`
	Remark         string            `gorm:"column:remark;size:500" json:"remark"`
	base.AuditModel
}

func (ProductStandardPrice) TableName() string {
	return "pd_product_standard_prices"
}
