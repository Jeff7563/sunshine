package stock

import (
	base "sunshine/entities/base"
	"time"
)

// ProductCosting ต้นทุนรับเข้า (PK: costing_id, FK: inbound_id, supplier_id, created_by)
type ProductCosting struct {
	CostingID         int        `gorm:"column:costing_id;primaryKey;autoIncrement" json:"costing_id"` // PK -> st_costing.costing_id
	InboundID         int        `gorm:"column:inbound_id" json:"inbound_id"`                          // FK -> st_inbound.inbound_id
	RecordDate        time.Time  `gorm:"column:record_date" json:"record_date"`
	SupplierID        int        `gorm:"column:supplier_id" json:"supplier_id"` // FK -> supplier/vendor master (external table)
	PaymentType       string     `gorm:"column:payment_type;size:100" json:"payment_type"`
	CreditDays        int        `gorm:"column:credit_days" json:"credit_days"`
	DueDate           *time.Time `gorm:"column:due_date" json:"due_date"`
	TaxInvoiceNo      string     `gorm:"column:tax_invoice_no;size:100" json:"tax_invoice_no"`
	TaxInvoiceDate    *time.Time `gorm:"column:tax_invoice_date" json:"tax_invoice_date"`
	VatRate           float64    `gorm:"column:vat_rate;type:decimal(5,2)" json:"vat_rate"`
	AmountBeforeTax   float64    `gorm:"column:amount_before_tax;type:decimal(15,2)" json:"amount_before_tax"`
	VatAmount         float64    `gorm:"column:vat_amount;type:decimal(15,2)" json:"vat_amount"`
	TotalAmountIncTax float64    `gorm:"column:total_amount_inc_tax;type:decimal(15,2)" json:"total_amount_inc_tax"`
	CreatedBy         int        `gorm:"column:created_by" json:"created_by"` // FK -> ac_accounts.AccID
	CreatedDate       time.Time  `gorm:"column:created_date;autoCreateTime" json:"created_date"`
	base.AuditModel
}

func (ProductCosting) TableName() string {
	return "st_costing"
}
