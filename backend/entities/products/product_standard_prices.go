package products

import base "sunshine/entities/base"
type ProductStandardPrice struct {
	PriceConfigID  int               `gorm:"column:price_config_id;primaryKey;autoIncrement" json:"price_config_id"`
	CondID         int               `gorm:"column:cond_id" json:"cond_id" binding:"required"`
	Condition      *VehicleCondition `gorm:"foreignKey:CondID" json:"condition,omitempty"`
	BrandID        int               `gorm:"column:brand_id" json:"brand_id" binding:"required"`
	Brand          *ProductBrand     `gorm:"foreignKey:BrandID" json:"brand,omitempty"`
	ModelID        int               `gorm:"column:model_id" json:"model_id" binding:"required"`
	Model          *ProductModel     `gorm:"foreignKey:ModelID" json:"model,omitempty"`
	SubModelID     int               `gorm:"column:sub_model_id" json:"sub_model_id"`
	SubModel       *ProductSubModel  `gorm:"foreignKey:SubModelID" json:"sub_model,omitempty"`
	DesignID       int               `gorm:"column:design_id" json:"design_id"`
	Design         *ProductPattern   `gorm:"foreignKey:DesignID" json:"design,omitempty"`
	ColorID        int               `gorm:"column:color_id" json:"color_id"`
	Color          *ProductColor     `gorm:"foreignKey:ColorID" json:"color,omitempty"`
	SizeID         int               `gorm:"column:size_id" json:"size_id"`
	Size           *EngineSize       `gorm:"foreignKey:SizeID" json:"size,omitempty"`
	CostExcludeVat float64           `gorm:"column:cost_exclude_vat;type:decimal(15,2)" json:"cost_exclude_vat"`
	SaleIncludeVat float64           `gorm:"column:sale_include_vat;type:decimal(15,2)" json:"sale_include_vat"`
	Remark         string            `gorm:"column:remark;size:500" json:"remark"`
	base.AuditModel
}

func (ProductStandardPrice) TableName() string {
	return "pd_product_standard_prices"
}
