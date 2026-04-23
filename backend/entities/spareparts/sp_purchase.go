package spareparts

import (
	base "sunshine/entities/base"
	"time"
)

// PurchaseSP Header (ซื้ออะไหล่)
type PurchaseSP struct {
	PurchaseID      int       `gorm:"column:purchase_id;primaryKey;autoIncrement" json:"purchase_id"` // PK -> sp_purchase.purchase_id
	ReceiveNo       string    `gorm:"column:receive_no;size:50;uniqueIndex" json:"receive_no"`
	BranchID        int       `gorm:"column:branch_id" json:"branch_id"` // FK -> branches.BranchID
	ReceiveDate     time.Time `gorm:"column:receive_date" json:"receive_date"`
	VendorID        int       `gorm:"column:vendor_id" json:"vendor_id"` // FK -> supplier/vendor master (external table)
	DeliveryNo      string    `gorm:"column:delivery_no;size:50" json:"delivery_no"`
	DeliveryDate    time.Time `gorm:"column:delivery_date" json:"delivery_date"`
	InvoiceNo       string    `gorm:"column:invoice_no;size:50" json:"invoice_no"`
	InvoiceDate     time.Time `gorm:"column:invoice_date" json:"invoice_date"`
	TaxReceivedDate time.Time `gorm:"column:tax_received_date" json:"tax_received_date"`
	CreditTerm      int       `gorm:"column:credit_term" json:"credit_term"`
	DueDate         time.Time `gorm:"column:due_date" json:"due_date"`
	TaxRate         float64   `gorm:"column:tax_rate;type:decimal(5,2)" json:"tax_rate"`
	PayType         string    `gorm:"column:pay_type;size:50" json:"pay_type"`
	VatType         string    `gorm:"column:vat_type;size:20" json:"vat_type"`
	CreatedBy       int       `gorm:"column:created_by" json:"created_by"` // FK -> ac_accounts.AccID
	base.AuditModel
}

func (PurchaseSP) TableName() string {
	return "sp_purchase"
}

// PurchaseSPItem Detail
type PurchaseSPItem struct {
	ItemID      int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"` // PK -> sp_purchase_items.item_id
	PurchaseID  int     `gorm:"column:purchase_id;index" json:"purchase_id"`            // FK -> sp_purchase.purchase_id
	ProductID   string  `gorm:"column:product_id;size:100" json:"product_id"`           // FK -> pd_products.product_id
	QtyOrder    float64 `gorm:"column:qty_order;type:decimal(15,2)" json:"qty_order"`
	QtyReceive  float64 `gorm:"column:qty_receive;type:decimal(15,2)" json:"qty_receive"`
	UnitPrice   float64 `gorm:"column:unit_price;type:decimal(15,2)" json:"unit_price"`
	DiscountAmt float64 `gorm:"column:discount_amt;type:decimal(15,2)" json:"discount_amt"`
	NetAmount   float64 `gorm:"column:net_amount;type:decimal(15,2)" json:"net_amount"`
	base.AuditModel
}

func (PurchaseSPItem) TableName() string {
	return "sp_purchase_items"
}
