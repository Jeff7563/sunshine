package products

import base "sunshine/entities/base"

// ProductColor สีสินค้า (PK: color_id)
type ProductColor struct {
	ColorID   int    `gorm:"column:color_id;primaryKey;autoIncrement" json:"color_id"` // PK
	ColorName string `gorm:"column:color_name;size:255;not null" json:"color_name" binding:"required,min=2,max=255"`
	Remark    string `gorm:"column:remark;size:500" json:"remark" binding:"max=500"`
	IsActive  bool   `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (ProductColor) TableName() string {
	return "pd_product_colors"
}
