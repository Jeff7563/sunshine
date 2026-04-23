package spareparts

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)

// PickingSP Header (เบิก/ขายอะไหล่)
type PickingSP struct {
	PickingID     int                        `gorm:"column:picking_id;primaryKey;autoIncrement" json:"picking_id"` // PK -> sp_picking.picking_id
	SaleTypeGroup string                     `gorm:"column:sale_type_group;size:50" json:"sale_type_group"`
	BranchID      uint                       `gorm:"column:branch_id;not null;foreignKey:BranchID;references:BranchID" json:"branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	Branch        *branchesentities.Branches `gorm:"foreignKey:BranchID;references:BranchID" json:"branch,omitempty"`
	PickingDate   time.Time                  `gorm:"column:picking_date" json:"picking_date"`
	SalePersonID  int                        `gorm:"column:sale_person_id" json:"sale_person_id"` // FK -> ac_accounts.AccID
	CustomerID    int                        `gorm:"column:customer_id" json:"customer_id"`       // FK -> customer master (external table)
	VatRate       float64                    `gorm:"column:vat_rate;type:decimal(5,2)" json:"vat_rate"`
	DiscountRate  float64                    `gorm:"column:discount_rate;type:decimal(5,2)" json:"discount_rate"`
	SaleLevel     int                        `gorm:"column:sale_level" json:"sale_level"`
	VatType       string                     `gorm:"column:vat_type;size:20" json:"vat_type"`
	Remark        string                     `gorm:"column:remark;type:text" json:"remark"`
	base.AuditModel
}

func (PickingSP) TableName() string {
	return "sp_picking"
}
