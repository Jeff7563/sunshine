package stock

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)

// TransferReceiving รับโอนสาขา (PK: receiving_id, FK: dispatch_branch_id, receiving_branch_id, to_warehouse_id, sender_staff_id, receiver_staff_id, approver_id)
type TransferReceiving struct {
	ReceivingID       int                        `gorm:"column:receiving_id;primaryKey;autoIncrement" json:"receiving_id"` // PK -> st_transfer_receiving.receiving_id
	TransferNo        string                     `gorm:"column:transfer_no;size:100" json:"transfer_no"`
	ReceiveDate       time.Time                  `gorm:"column:receive_date" json:"receive_date"`
	DispatchBranchID  uint                       `gorm:"column:dispatch_branch_id;not null;foreignKey:DispatchBranchID;references:BranchID" json:"dispatch_branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	DispatchBranch    *branchesentities.Branches `gorm:"foreignKey:DispatchBranchID;references:BranchID" json:"dispatch_branch,omitempty"`
	ReceivingBranchID uint                       `gorm:"column:receiving_branch_id;not null;foreignKey:ReceivingBranchID;references:BranchID" json:"receiving_branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	ReceivingBranch   *branchesentities.Branches `gorm:"foreignKey:ReceivingBranchID;references:BranchID" json:"receiving_branch,omitempty"`
	ToWarehouseID     int                        `gorm:"column:to_warehouse_id" json:"to_warehouse_id"`     // FK -> st_warehouse.warehousepart_id
	SenderStaffID     int                        `gorm:"column:sender_staff_id" json:"sender_staff_id"`     // FK -> ac_accounts.AccID
	ReceiverStaffID   int                        `gorm:"column:receiver_staff_id" json:"receiver_staff_id"` // FK -> ac_accounts.AccID
	ApproverID        *int                       `gorm:"column:approver_id" json:"approver_id"`             // FK -> ac_accounts.AccID

	base.AuditModel
}

func (TransferReceiving) TableName() string {
	return "st_transfer_receiving"
}
