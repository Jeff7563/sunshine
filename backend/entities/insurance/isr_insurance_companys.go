package insurance

import base "sunshine/entities/base"
type InsuranceCompanys struct {
	CompanyID   int    `gorm:"column:CompanyID;primaryKey" json:"company_id"`
	CompanyName string `gorm:"column:CompanyName" json:"company_name"`
	Address1    string `gorm:"column:Address1" json:"address1"`
	Address2    string `gorm:"column:Address2" json:"address2"`
	Phone       string `gorm:"column:Phone" json:"phone"`
	Email       string `gorm:"column:Email" json:"email"`
	TaxpayerID  string `gorm:"column:TaxpayerID" json:"taxpayer_id"`
	base.AuditModel
}
func (InsuranceCompanys) TableName() string {
	return "isr_insurance_companys"
}
