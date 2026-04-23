package spareparts

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)

// PurchaseSP Header (ซื้ออะไหล่)
type PurchaseSP struct {
	PurchaseID      int                        `gorm:"column:purchase_id;primaryKey;autoIncrement" json:"purchase_id"` // PK -> sp_purchase.purchase_id
	ReceiveNo       string                     `gorm:"column:receive_no;size:50;uniqueIndex" json:"receive_no"`
	BranchID        uint                       `gorm:"column:branch_id;not null;foreignKey:BranchID;references:BranchID" json:"branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	Branch          *branchesentities.Branches `gorm:"foreignKey:BranchID;references:BranchID" json:"branch,omitempty"`
	ReceiveDate     time.Time                  `gorm:"column:receive_date" json:"receive_date"`
	VendorID        int                        `gorm:"column:vendor_id" json:"vendor_id"` // FK -> supplier/vendor master (external table)
	DeliveryNo      string                     `gorm:"column:delivery_no;size:50" json:"delivery_no"`
	DeliveryDate    time.Time                  `gorm:"column:delivery_date" json:"delivery_date"`
	InvoiceNo       string                     `gorm:"column:invoice_no;size:50" json:"invoice_no"`
	InvoiceDate     time.Time                  `gorm:"column:invoice_date" json:"invoice_date"`
	TaxReceivedDate time.Time                  `gorm:"column:tax_received_date" json:"tax_received_date"`
	CreditTerm      int                        `gorm:"column:credit_term" json:"credit_term"`
	DueDate         time.Time                  `gorm:"column:due_date" json:"due_date"`
	TaxRate         float64                    `gorm:"column:tax_rate;type:decimal(5,2)" json:"tax_rate"`
	PayType         string                     `gorm:"column:pay_type;size:50" json:"pay_type"`
	VatType         string                     `gorm:"column:vat_type;size:20" json:"vat_type"`
	CreatedBy       int                        `gorm:"column:created_by" json:"created_by"` // FK -> ac_accounts.AccID
	base.AuditModel
}

func (PurchaseSP) TableName() string {
	return "sp_purchase"
}
