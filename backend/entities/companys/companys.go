package companys

import "gorm.io/gorm"

type Companys struct {
	CompanyID   uint   `gorm:"primaryKey;autoIncrement" json:"company_id"`
	Company_Name string `gorm:"size:255;not null;index" json:"company_name"`
	Address     string `gorm:"size:255" json:"address"`
	Phone       string `gorm:"size:20" json:"phone"`
	Email       string `gorm:"size:255" json:"email"`
	TaxID      string `gorm:"size:20" json:"tax_id"`
	gorm.Model
}

// TableName กำหนดชื่อตาราง
func (Companys) TableName() string {
	return "companys"
}