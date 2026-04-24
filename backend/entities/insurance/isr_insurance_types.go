package insurance

import base "sunshine/entities/base"
type InsuranceTypes struct {
	TypeID   int    `gorm:"column:TypeID;primaryKey" json:"type_id"`
	TypeName string `gorm:"column:TypeName" json:"type_name"`
	base.AuditModel
}
func (InsuranceTypes) TableName() string {
	return "isr_insurance_types"
}
