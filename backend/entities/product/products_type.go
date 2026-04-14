package entities

import base "sunshine/entities/base"

// product_type แทนข้อมูลประเภทของสินค้าในระบบ (ตาราง product_type ในฐานข้อมูล)
type ProductsType struct {
	TypeID   int    `gorm:"column:TypeID;primaryKey" json:"type_id"` // รหัสประเภทสินค้า
	TypeName string `gorm:"column:TypeName" json:"type_name"`        // ชื่อประเภทสินค้า
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (ProductsType) TableName() string {
	return "pd_products_type"
}
