package spareparts

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)

// CustomerReturnSP Header (รับคืนอะไหล่จากลูกค้า)
type CustomerReturnSP struct {
	ReturnID          int                        `gorm:"column:return_id;primaryKey;autoIncrement" json:"return_id"` // PK -> sp_customer_return.return_id
	ReceiveReturnNo   string                     `gorm:"column:receive_return_no;size:50;uniqueIndex" json:"receive_return_no"`
	BranchID          uint                       `gorm:"column:branch_id;not null;foreignKey:BranchID;references:BranchID" json:"branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	Branch            *branchesentities.Branches `gorm:"foreignKey:BranchID;references:BranchID" json:"branch,omitempty"`
	ReceiveReturnDate time.Time                  `gorm:"column:receive_return_date" json:"receive_return_date"`
	ReturnEmpID       int                        `gorm:"column:return_emp_id" json:"return_emp_id"` // FK -> ac_accounts.AccID
	RefRequisitionNo  string                     `gorm:"column:ref_requisition_no;size:50" json:"ref_requisition_no"`
	SaleDate          time.Time                  `gorm:"column:sale_date" json:"sale_date"`
	CustomerID        int                        `gorm:"column:customer_id" json:"customer_id"` // FK -> customer master (external table)
	ReturnReason      string                     `gorm:"column:return_reason;type:text" json:"return_reason"`
	Status            string                     `gorm:"column:status;size:50" json:"status"`
	base.AuditModel
}

func (CustomerReturnSP) TableName() string {
	return "sp_customer_return"
}
