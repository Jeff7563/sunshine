package spareparts

import (
	base "sunshine/entities/base"
	"time"
)
type TransferReceiveSP struct {
	ReceiveID     int       `gorm:"column:receive_id;primaryKey;autoIncrement" json:"receive_id"`
	TransferID    int       `gorm:"column:transfer_id;index" json:"transfer_id"`
	ToBranchID    uint      `gorm:"column:to_branch_id;not null" json:"to_branch_id"`
	ReceiveDate   time.Time `gorm:"column:receive_date" json:"receive_date"`
	WarehouseID   int       `gorm:"column:warehouse_id" json:"warehouse_id"`
	SenderEmpID   int       `gorm:"column:sender_emp_id" json:"sender_emp_id"`
	ReceiverEmpID int       `gorm:"column:receiver_emp_id" json:"receiver_emp_id"`
	ApproverID    int       `gorm:"column:approver_id" json:"approver_id"`
	Remark        string    `gorm:"column:remark;type:text" json:"remark"`
	base.AuditModel
}

func (TransferReceiveSP) TableName() string {
	return "sp_transfer_receive"
}
