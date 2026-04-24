package insurance

import base "sunshine/entities/base"
type Insurances struct {
	InsuranceID   int    `gorm:"column:InsuranceID;primaryKey" json:"insurance_id"`
	AccID         int    `gorm:"column:AccID" json:"acc_id"`
	InsuranceType string `gorm:"column:InsuranceType" json:"insurance_type"`
	Provider      string `gorm:"column:Provider" json:"provider"`
	StartDate     string `gorm:"column:StartDate" json:"start_date"`
	EndDate       string `gorm:"column:EndDate" json:"end_date"`
	base.AuditModel
}
func (Insurances) TableName() string {
	return "isr_insurances"
}
