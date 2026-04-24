package sell

import base "sunshine/entities/base"
type Sell struct {
	SellID       int     `gorm:"column:SellID;primaryKey" json:"sell_id"`
	AccID        int     `gorm:"column:AccID" json:"acc_id"`
	StockID      int     `gorm:"column:StockID" json:"stock_id"`
	SellAmount   int     `gorm:"column:SellAmount" json:"sell_amount"`
	SellPrice    float64 `gorm:"column:SellPrice" json:"sell_price"`
	SellDateTime string  `gorm:"column:SellDateTime" json:"sell_date_time"`
	base.AuditModel
}

func (Sell) TableName() string {
	return "sl_sells"
}
