package spareparts

import (
	base "sunshine/entities/base"
	"time"
)

// ReturnSP Header (คืนอะไหล่ให้ Supplier)
type ReturnSP struct {
	ReturnID       int       `gorm:"column:return_id;primaryKey;autoIncrement" json:"return_id"` // PK -> sp_return_vendor.return_id
	BranchID       int       `gorm:"column:branch_id" json:"branch_id"`                          // FK -> branches.BranchID
	ReturnNo       string    `gorm:"column:return_no;size:50;uniqueIndex" json:"return_no"`
	ReturnDate     time.Time `gorm:"column:return_date" json:"return_date"`
	PurchaseID     int       `gorm:"column:purchase_id" json:"purchase_id"` // FK -> sp_purchase.purchase_id
	CreditNoteNo   string    `gorm:"column:credit_note_no;size:50" json:"credit_note_no"`
	CreditNoteDate time.Time `gorm:"column:credit_note_date" json:"credit_note_date"`
	VendorID       int       `gorm:"column:vendor_id" json:"vendor_id"` // FK -> supplier/vendor master (external table)
	DueDate        time.Time `gorm:"column:due_date" json:"due_date"`
	TaxRate        float64   `gorm:"column:tax_rate;type:decimal(5,2)" json:"tax_rate"`
	VatType        string    `gorm:"column:vat_type;size:20" json:"vat_type"`
	ReturnReason   string    `gorm:"column:return_reason;type:text" json:"return_reason"`
	CreatedBy      int       `gorm:"column:created_by" json:"created_by"` // FK -> ac_accounts.AccID
	base.AuditModel
}

func (ReturnSP) TableName() string {
	return "sp_return_vendor"
}

// ReturnSPItem Detail
type ReturnSPItem struct {
	ItemID     int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"` // PK -> sp_return_vendor_items.item_id
	ReturnID   int     `gorm:"column:return_id;index" json:"return_id"`                // FK -> sp_return_vendor.return_id
	ProductID  string  `gorm:"column:product_id;size:100" json:"product_id"`           // FK -> pd_products.product_id
	InvoiceNo  string  `gorm:"column:invoice_no;size:50" json:"invoice_no"`
	QtyReturn  float64 `gorm:"column:qty_return;type:decimal(15,2)" json:"qty_return"`
	UnitCost   float64 `gorm:"column:unit_cost;type:decimal(15,2)" json:"unit_cost"`
	TotalPrice float64 `gorm:"column:total_price;type:decimal(15,2)" json:"total_price"`
	base.AuditModel
}

func (ReturnSPItem) TableName() string {
	return "sp_return_vendor_items"
}
