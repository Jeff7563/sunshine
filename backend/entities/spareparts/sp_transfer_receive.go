package spareparts

import (
	base "sunshine/entities/base"
	"time"
)

// TransferReceiveSP Header (รับโอนอะไหล่)
type TransferReceiveSP struct {
	ReceiveID     int       `gorm:"column:receive_id;primaryKey;autoIncrement" json:"receive_id"` // PK -> sp_transfer_receive.receive_id
	TransferID    int       `gorm:"column:transfer_id;index" json:"transfer_id"`                  // FK -> sp_transfer_branch.transfer_id
	ToBranchID    int       `gorm:"column:to_branch_id" json:"to_branch_id"`                      // FK -> branches.BranchID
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

// TransferReceiveSPItem Detail
type TransferReceiveSPItem struct {
	ItemID      int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"` // PK -> sp_transfer_receive_items.item_id
	ReceiveID   int     `gorm:"column:receive_id;index" json:"receive_id"`              // FK -> sp_transfer_receive.receive_id
	ProductID   string  `gorm:"column:product_id;size:100" json:"product_id"`           // FK -> pd_products.product_id
	QtyTransfer float64 `gorm:"column:qty_transfer;type:decimal(15,2)" json:"qty_transfer"`
	UnitValue   float64 `gorm:"column:unit_value;type:decimal(15,2)" json:"unit_value"`
	TotalValue  float64 `gorm:"column:total_value;type:decimal(15,2)" json:"total_value"`
	base.AuditModel
}

func (TransferReceiveSPItem) TableName() string {
	return "sp_transfer_receive_items"
}
