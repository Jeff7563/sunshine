package entities
// product_type แทนข้อมูลประเภทของสินค้าในระบบ (ตาราง product_type ในฐานข้อมูล)
type ProductType struct {
	TypeID   int    `gorm:"column:TypeID;primaryKey" json:"type_id"` // รหัสประเภทสินค้า
	TypeName string `gorm:"column:TypeName" json:"type_name"`       // ชื่อประเภทสินค้า
}

// TableName กำหนดชื่อตาราง
func (ProductType) TableName() string {
	return "product_type"
}