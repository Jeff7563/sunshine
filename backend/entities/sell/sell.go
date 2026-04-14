package entities

import base "sunshine/entities/base"

// sell แทนข้อมูลการขายในระบบ (ตาราง sell ในฐานข้อมูล)
type Sell struct {
	SellID       int     `gorm:"column:SellID;primaryKey" json:"sell_id"`   // รหัสการขาย
	AccID        int     `gorm:"column:AccID" json:"acc_id"`                // รหัสบัญชีผู้ใช้ที่ทำการขาย
	StockID      int     `gorm:"column:StockID" json:"stock_id"`            // รหัสสินค้า
	SellAmount   int     `gorm:"column:SellAmount" json:"sell_amount"`      // จำนวนที่ขาย
	SellPrice    float64 `gorm:"column:SellPrice" json:"sell_price"`        // ราคาขายต่อหน่วย
	SellDateTime string  `gorm:"column:SellDateTime" json:"sell_date_time"` // วันที่และเวลาที่ทำการขาย
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (Sell) TableName() string {
	return "sl_sells"
}
