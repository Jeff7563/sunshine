package spareparts

import (
	base "sunshine/entities/base"
	"time"
)

// TransferReceiveSP Header (รับโอนอะไหล่)
type TransferReceiveSP struct {
	ReceiveID     int       `gorm:"column:receive_id;primaryKey;autoIncrement" json:"receive_id"` // PK -> sp_transfer_receive.receive_id
	TransferID    int       `gorm:"column:transfer_id;index" json:"transfer_id"`                  // FK -> sp_transfer_branch.transfer_id
	ToBranchID    uint      `gorm:"column:to_branch_id;not null" json:"to_branch_id"`             // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	ReceiveDate   time.Time `gorm:"column:receive_date" json:"receive_date"`
	WarehouseID   int       `gorm:"column:warehouse_id" json:"warehouse_id"`       // FK -> st_warehouse.warehousepart_id
	SenderEmpID   int       `gorm:"column:sender_emp_id" json:"sender_emp_id"`     // FK -> ac_accounts.AccID
	ReceiverEmpID int       `gorm:"column:receiver_emp_id" json:"receiver_emp_id"` // FK -> ac_accounts.AccID
	ApproverID    int       `gorm:"column:approver_id" json:"approver_id"`         // FK -> ac_accounts.AccID
	Remark        string    `gorm:"column:remark;type:text" json:"remark"`
	base.AuditModel
}

func (TransferReceiveSP) TableName() string {
	return "sp_transfer_receive"
}
