package entities

import base "sunshine/entities/base"

// Branch แทนข้อมูลสาขาที่ใช้ผูกกับคลังสินค้า
type Branch struct {
	BranchID   int    `gorm:"column:BranchID;primaryKey" json:"branch_id"`
	BranchCode string `gorm:"column:BranchCode;size:100;uniqueIndex;not null" json:"branch_code"`
	BranchName string `gorm:"column:BranchName;size:255;not null" json:"branch_name"`
	Address    string `gorm:"column:Address;size:500" json:"address"`
	IsActive   bool   `gorm:"column:IsActive;default:true" json:"is_active"`
	base.AuditModel
}

// TableName กำหนดชื่อตารางสาขา
func (Branch) TableName() string {
	return "st_branches"
}
