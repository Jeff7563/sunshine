package products

import base "sunshine/entities/base"
type EngineSize struct {
	SizeID   int    `gorm:"column:size_id;primaryKey;autoIncrement" json:"size_id"`
	SizeName string `gorm:"column:size_name;size:50;not null" json:"size_name" binding:"required,max=50"`
	IsActive bool   `gorm:"column:is_active;default:true" json:"is_active"`
	base.AuditModel
}

func (EngineSize) TableName() string {
	return "pd_engine_sizes"
}
