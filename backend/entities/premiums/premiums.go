package entities

import base "sunshine/entities/base"

// premium.go แทนข้อมูลพรีเมียมในระบบ (ตาราง premiums ในฐานข้อมูล)
type Premiums struct {
	PremiumID   int     `gorm:"column:PremiumID;primaryKey" json:"premium_id"` // รหัสพรีเมียม
	PremiumName string  `gorm:"column:PremiumName" json:"premium_name"`        // ชื่อพรีเมียม
	Price       float64 `gorm:"column:Price" json:"price"`                     // ราคาพรีเมียม
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (Premiums) TableName() string {
	return "premiums"
}

type PremiumMovementReportRow struct {
	SaleID        int     `json:"sale_id"`
	StockID       int     `json:"stock_id"`
	ItemCode      string  `json:"item_code"`
	ItemName      string  `json:"item_name"`
	ContractNo    string  `json:"contract_no"`
	CustomerName  string  `json:"customer_name"`
	WarehouseName string  `json:"warehouse_name"`
	BranchName    string  `json:"branch_name"`
	SellAmount    int     `json:"sell_amount"`
	SellPrice     float64 `json:"sell_price"`
	SellDateTime  string  `json:"sell_date_time"`
}

type PremiumPendingOutOfStockRow struct {
	StockID       int    `json:"stock_id"`
	ItemCode      string `json:"item_code"`
	ItemName      string `json:"item_name"`
	ContractNo    string `json:"contract_no"`
	CustomerName  string `json:"customer_name"`
	WarehouseName string `json:"warehouse_name"`
	BranchName    string `json:"branch_name"`
	CurrentStock  int    `json:"current_stock"`
	SoldLast30d   int    `json:"sold_last_30d"`
	StockGap      int    `json:"stock_gap"`
	Status        string `json:"status"`
}

type PremiumNonMovingRow struct {
	StockID           int    `json:"stock_id"`
	ItemCode          string `json:"item_code"`
	ItemName          string `json:"item_name"`
	WarehouseName     string `json:"warehouse_name"`
	BranchName        string `json:"branch_name"`
	Quantity          int    `json:"quantity"`
	LastMovementAt    string `json:"last_movement_at"`
	DaysWithoutMotion int    `json:"days_without_motion"`
	Status            string `json:"status"`
}

type PremiumReportSummary struct {
	MovementCount          int `json:"movement_count"`
	PendingOutOfStockCount int `json:"pending_out_of_stock_count"`
	NonMovingCount         int `json:"non_moving_count"`
}

type PremiumReportsOverview struct {
	Summary           PremiumReportSummary          `json:"summary"`
	MovementHistory   []PremiumMovementReportRow    `json:"movement_history"`
	PendingOutOfStock []PremiumPendingOutOfStockRow `json:"pending_out_of_stock"`
	NonMoving         []PremiumNonMovingRow         `json:"non_moving"`
}
