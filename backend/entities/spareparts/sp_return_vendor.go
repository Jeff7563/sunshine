package spareparts

import (
	base "sunshine/entities/base"
	"time"
)
type ReturnSP struct {
	ReturnID       int       `gorm:"column:return_id;primaryKey;autoIncrement" json:"return_id"`
	BranchID       uint      `gorm:"column:branch_id;not null" json:"branch_id"`
	ReturnNo       string    `gorm:"column:return_no;size:50;uniqueIndex" json:"return_no"`
	ReturnDate     time.Time `gorm:"column:return_date" json:"return_date"`
	PurchaseID     int       `gorm:"column:purchase_id" json:"purchase_id"`
	CreditNoteNo   string    `gorm:"column:credit_note_no;size:50" json:"credit_note_no"`
	CreditNoteDate time.Time `gorm:"column:credit_note_date" json:"credit_note_date"`
	VendorID       int       `gorm:"column:vendor_id" json:"vendor_id"`
	DueDate        time.Time `gorm:"column:due_date" json:"due_date"`
	TaxRate        float64   `gorm:"column:tax_rate;type:decimal(5,2)" json:"tax_rate"`
	VatType        string    `gorm:"column:vat_type;size:20" json:"vat_type"`
	ReturnReason   string    `gorm:"column:return_reason;type:text" json:"return_reason"`
	CreatedBy      int       `gorm:"column:created_by" json:"created_by"`
	base.AuditModel
}

func (ReturnSP) TableName() string {
	return "sp_return_vendor"
}
