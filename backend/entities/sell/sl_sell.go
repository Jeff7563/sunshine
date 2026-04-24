package sell

import base "sunshine/entities/base"

// Sell รายการขาย (PK: SellID, FK: AccID, StockID)
type Sell struct {
	SellID       int     `gorm:"column:SellID;primaryKey" json:"sell_id"`   // PK: รหัสการขาย
	AccID        int     `gorm:"column:AccID" json:"acc_id"`                // FK -> ac_accounts.AccID
	StockID      int     `gorm:"column:StockID" json:"stock_id"`            // FK -> st_stock_items.stock_id
	SellAmount   int     `gorm:"column:SellAmount" json:"sell_amount"`      // จำนวนที่ขาย
	SellPrice    float64 `gorm:"column:SellPrice" json:"sell_price"`        // ราคาขายต่อหน่วย
	SellDateTime string  `gorm:"column:SellDateTime" json:"sell_date_time"` // วันเวลาขาย
	base.AuditModel
}

func (Sell) TableName() string {
	return "sl_sells"
}
