package stock

import (
	base "sunshine/entities/base"
	"time"
)

// TransferReceiving รับโอนสาขา (PK: receiving_id, FK: dispatch_branch_id, receiving_branch_id, to_warehouse_id, sender_staff_id, receiver_staff_id, approver_id)
type TransferReceiving struct {
	ReceivingID       int       `gorm:"column:receiving_id;primaryKey;autoIncrement" json:"receiving_id"` // PK -> st_transfer_receiving.receiving_id
	TransferNo        string    `gorm:"column:transfer_no;size:100" json:"transfer_no"`
	ReceiveDate       time.Time `gorm:"column:receive_date" json:"receive_date"`
	DispatchBranchID  int       `gorm:"column:dispatch_branch_id" json:"dispatch_branch_id"`   // FK -> branches.BranchID
	ReceivingBranchID int       `gorm:"column:receiving_branch_id" json:"receiving_branch_id"` // FK -> branches.BranchID
	ToWarehouseID     int       `gorm:"column:to_warehouse_id" json:"to_warehouse_id"`         // FK -> st_warehouse.warehousepart_id
	SenderStaffID     int       `gorm:"column:sender_staff_id" json:"sender_staff_id"`         // FK -> ac_accounts.AccID
	ReceiverStaffID   int       `gorm:"column:receiver_staff_id" json:"receiver_staff_id"`     // FK -> ac_accounts.AccID
	ApproverID        *int      `gorm:"column:approver_id" json:"approver_id"`                 // FK -> ac_accounts.AccID

	Items []TransferReceivingItem `gorm:"foreignKey:ReceivingID" json:"items,omitempty"`
	base.AuditModel
}

func (TransferReceiving) TableName() string {
	return "st_transfer_receiving"
}
