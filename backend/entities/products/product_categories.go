package products

import base "sunshine/entities/base"
type ProductCategory struct {
	CategoryID   int    `gorm:"column:category_id;primaryKey;autoIncrement" json:"category_id"`
	CategoryName string `gorm:"column:category_name;size:255;not null" json:"category_name" binding:"required,min=2,max=255"`
	Remark       string `gorm:"column:remark;size:500" json:"remark" binding:"max=500"`
	IsActive     bool   `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (ProductCategory) TableName() string {
	return "pd_product_categories"
}
