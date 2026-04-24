package stock

import base "sunshine/entities/base"
type StockInboundItem struct {
	InboundItemID    int     `gorm:"column:inbound_item_id;primaryKey;autoIncrement" json:"inbound_item_id"`
	InboundID        int     `gorm:"column:inbound_id;foreignKey:InboundID;references:InboundID" json:"inbound_id"`
	ProductID        int     `gorm:"column:product_id" json:"product_id"`
	EngineNo         string  `gorm:"column:engine_no;size:255;index" json:"engine_no"`
	ChassisNumber    string  `gorm:"column:chassis_number;size:255;index" json:"chassis_number"`
	LicensePlate     string  `gorm:"column:license_plate;size:100" json:"license_plate"`
	Mileage          int     `gorm:"column:mileage" json:"mileage"`
	ManufactureYear  int     `gorm:"column:manufacture_year" json:"manufacture_year"`
	Cost             float64 `gorm:"column:cost;type:decimal(15,2)" json:"cost"`
	SalePriceVat     float64 `gorm:"column:sale_price_vat;type:decimal(15,2)" json:"sale_price_vat"`
	ReceiveCondition string  `gorm:"column:receive_condition;size:50" json:"receive_condition"`
	CurrentStatus    string  `gorm:"column:current_status;size:50" json:"current_status"`
	SourceFrom       string  `gorm:"column:source_from;size:255" json:"source_from"`
	Remark           string  `gorm:"column:remark;size:500" json:"remark"`
	base.AuditModel
}

func (StockInboundItem) TableName() string {
	return "st_inbound_items"
}
