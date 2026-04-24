package products

import base "sunshine/entities/base"
type VehicleCondition struct {
	CondID   int    `gorm:"column:cond_id;primaryKey;autoIncrement" json:"cond_id"`
	CondName string `gorm:"column:cond_name;size:255;not null" json:"cond_name" binding:"required,min=2,max=255"`
	IsActive bool   `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (VehicleCondition) TableName() string {
	return "pd_vehicle_conditions"
}
