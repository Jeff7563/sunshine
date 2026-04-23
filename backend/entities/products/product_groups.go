package products

import base "sunshine/entities/base"

// ProductGroup กลุ่มสินค้า (PK: group_id)
type ProductGroup struct {
	GroupID          int              `gorm:"column:group_id;primaryKey;autoIncrement" json:"group_id"` // PK
	GroupName        string           `gorm:"column:group_name;size:255;not null" json:"group_name" binding:"required,min=2,max=255"`
	AccountCode      string           `gorm:"column:account_code;size:100" json:"account_code" binding:"max=100"`
	DiscountLimit    float64          `gorm:"column:discount_limit;type:decimal(5,2)" json:"discount_limit" binding:"min=0,max=100"`       // %
	PurchaseDiscount float64          `gorm:"column:purchase_discount;type:decimal(5,2)" json:"purchase_discount" binding:"min=0,max=100"` // %
	IsActive         bool             `gorm:"column:is_active;default:true" json:"is_active"`
	CategoryID       int              `gorm:"column:category_id" json:"category_id" binding:"required"` // FK -> pd_product_categories.category_id
	Category         *ProductCategory `gorm:"foreignKey:CategoryID" json:"category,omitempty"`
	base.AuditModel
}

func (ProductGroup) TableName() string {
	return "pd_product_groups"
}
