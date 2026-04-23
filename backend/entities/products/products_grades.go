package products

import base "sunshine/entities/base"

// ProductsGrade เกรดสินค้า (PK: grade_id)
type ProductsGrade struct {
	GradeID          int    `gorm:"column:grade_id;primaryKey;autoIncrement" json:"grade_id"` // PK: รหัสเกรด
	GradeName        string `gorm:"column:grade_name;size:255;not null" json:"grade_name" binding:"required,min=2,max=255"`
	GradeDescription string `gorm:"column:grade_description;size:500" json:"grade_description"`
	IsActive         bool   `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (ProductsGrade) TableName() string {
	return "pd_products_grades"
}
