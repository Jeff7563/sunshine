package stock

import base "sunshine/entities/base"

// RepairItem รายการซ่อม (PK: item_id, FK: job_id)
type RepairItem struct {
	ItemID      int     `gorm:"column:item_id;primaryKey;autoIncrement" json:"item_id"`        // PK -> st_repair_items.item_id
	JobID       int     `gorm:"column:job_id;foreignKey:JobID;references:JobID" json:"job_id"` // FK -> st_repair_jobs.job_id
	ItemName    string  `gorm:"column:item_name;size:255;not null" json:"item_name"`
	Quantity    float64 `gorm:"column:quantity;type:decimal(10,2)" json:"quantity"`
	UnitCost    float64 `gorm:"column:unit_cost;type:decimal(15,2)" json:"unit_cost"`
	VatAmount   float64 `gorm:"column:vat_amount;type:decimal(15,2)" json:"vat_amount"`
	TotalIncVat float64 `gorm:"column:total_inc_vat;type:decimal(15,2)" json:"total_inc_vat"`
	base.AuditModel
}

func (RepairItem) TableName() string {
	return "st_repair_items"
}
