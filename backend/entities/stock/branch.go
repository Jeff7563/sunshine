package stock

import base "sunshine/entities/base"

// Branch สาขา (PK: BranchID)
// ใช้ผูกกับคลังสินค้า (Warehouse)
type Branch struct {
	BranchID   int    `gorm:"column:BranchID;primaryKey" json:"branch_id"` // PK
	BranchCode string `gorm:"column:BranchCode;size:100;uniqueIndex;not null" json:"branch_code" binding:"required,max=100"`
	BranchName string `gorm:"column:BranchName;size:255;not null" json:"branch_name" binding:"required,min=2,max=255"`
	Address    string `gorm:"column:Address;size:500" json:"address" binding:"max=500"`
	IsActive   bool   `gorm:"column:IsActive;default:true" json:"is_active"`
	base.AuditModel
}

func (Branch) TableName() string {
	return "st_branches"
}
