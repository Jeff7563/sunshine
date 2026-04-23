package products

import base "sunshine/entities/base"

// ProductSubModel รุ่นย่อยสินค้า (PK: sub_model_id, FK: model_id)
type ProductSubModel struct {
	SubModelID   int           `gorm:"column:sub_model_id;primaryKey;autoIncrement" json:"sub_model_id"` // PK: รหัสรุ่นย่อย
	SubModelName string        `gorm:"column:sub_model_name;size:255;not null" json:"sub_model_name" binding:"required,min=2,max=255"`
	ModelID      int           `gorm:"column:model_id" json:"model_id" binding:"required"` // FK -> pd_products_models.model_id
	Model        *ProductModel `gorm:"foreignKey:ModelID" json:"model,omitempty"`
	Remark       string        `gorm:"column:remark;size:500" json:"remark"`
	IsActive     bool          `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (ProductSubModel) TableName() string {
	return "pd_product_sub_models"
}
