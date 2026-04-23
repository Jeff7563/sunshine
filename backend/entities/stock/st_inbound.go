package stock

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)

// StockInbound รับเข้าสต็อก (PK: inbound_id, FK: branch_id, supplier_id, warehouse_id, created_by)
type StockInbound struct {
	InboundID         int                        `gorm:"column:inbound_id;primaryKey;autoIncrement" json:"inbound_id"` // PK -> st_inbound.inbound_id
	ReceiveNo         string                     `gorm:"column:receive_no;size:100;uniqueIndex" json:"receive_no"`
	ReceiveDate       time.Time                  `gorm:"column:receive_date" json:"receive_date"`
	BranchID          uint                       `gorm:"column:branch_id;not null;foreignKey:BranchID;references:BranchID" json:"branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	Branch            *branchesentities.Branches `gorm:"foreignKey:BranchID;references:BranchID" json:"branch,omitempty"`
	SupplierID        int                        `gorm:"column:supplier_id" json:"supplier_id"` // FK -> supplier/vendor master (external table)
	DeliveryNo        string                     `gorm:"column:delivery_no;size:100" json:"delivery_no"`
	DeliveryDate      *time.Time                 `gorm:"column:delivery_date" json:"delivery_date"`
	InvoiceNo         string                     `gorm:"column:invoice_no;size:100" json:"invoice_no"`
	InvoiceDate       *time.Time                 `gorm:"column:invoice_date" json:"invoice_date"`
	InvoiceIssuerName string                     `gorm:"column:invoice_issuer_name;size:255" json:"invoice_issuer_name"`
	WarehouseID       int                        `gorm:"column:warehouse_id" json:"warehouse_id"` // FK -> st_warehouse.warehousepart_id
	CreatedBy         int                        `gorm:"column:created_by" json:"created_by"`     // FK -> ac_accounts.AccID
	CreatedDate       time.Time                  `gorm:"column:created_date;autoCreateTime" json:"created_date"`

	base.AuditModel
}

func (StockInbound) TableName() string {
	return "st_inbound"
}
