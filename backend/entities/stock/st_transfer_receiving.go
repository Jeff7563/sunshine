package stock

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)
type TransferReceiving struct {
	ReceivingID       int                        `gorm:"column:receiving_id;primaryKey;autoIncrement" json:"receiving_id"`
	TransferNo        string                     `gorm:"column:transfer_no;size:100" json:"transfer_no"`
	ReceiveDate       time.Time                  `gorm:"column:receive_date" json:"receive_date"`
	DispatchBranchID  uint                       `gorm:"column:dispatch_branch_id;not null" json:"dispatch_branch_id"`
	DispatchBranch    *branchesentities.Branches `gorm:"foreignKey:DispatchBranchID;-:migration" json:"dispatch_branch,omitempty"`
	ReceivingBranchID uint                       `gorm:"column:receiving_branch_id;not null" json:"receiving_branch_id"`
	ReceivingBranch   *branchesentities.Branches `gorm:"foreignKey:ReceivingBranchID;-:migration" json:"receiving_branch,omitempty"`
	ToWarehouseID     int                        `gorm:"column:to_warehouse_id" json:"to_warehouse_id"`
	SenderStaffID     int                        `gorm:"column:sender_staff_id" json:"sender_staff_id"`
	ReceiverStaffID   int                        `gorm:"column:receiver_staff_id" json:"receiver_staff_id"`
	ApproverID        *int                       `gorm:"column:approver_id" json:"approver_id"`

	base.AuditModel
}

func (TransferReceiving) TableName() string {
	return "st_transfer_receiving"
}
