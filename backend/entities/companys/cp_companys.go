package companies

import (
	"time"

	"gorm.io/gorm"
)

type Companys struct {
	CompanyID    uint           `gorm:"primaryKey;autoIncrement" json:"company_id"` // PK -> companys.company_id
	Company_Name string         `gorm:"size:255;not null;index" json:"company_name"`
	Address      string         `gorm:"size:255" json:"address"`
	Phone        string         `gorm:"size:20" json:"phone"`
	Email        string         `gorm:"size:255" json:"email"`
	TaxID        string         `gorm:"size:20" json:"tax_id"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
}

// TableName กำหนดชื่อตาราง
func (Companys) TableName() string {
	return "companys"
}
