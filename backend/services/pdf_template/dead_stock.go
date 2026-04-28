package pdftem

import (
	"time"
)

// DeadStockReport โครงสร้างข้อมูลสำหรับรายงาน Dead Stock
type DeadStockReport struct {
	CompanyName    string
	InactivePeriod string
	Branch         string
	PrintTime      string
	TotalItems     string
	GrandTotalCost string
	Data           []DeadStockItem
}

type DeadStockItem struct {
	ProductCode string
	ProductName string
	Model       string
	Category    string
	Branch      string
	OnhandQty   string
	StockQty    string
	CostPrice   string
	TotalCost   string
	SellPrice   string
	LastDate    string
}

// ExportDeadStockExample สร้าง PDF ตัวอย่างรายงาน Dead Stock
func ExportDeadStockExample() {
	data := DeadStockReport{
		CompanyName:    "บริษัท อึ่งกุ่ยเฮงสกลนคร จำกัด",
		InactivePeriod: "1 เดือน",
		Branch:         "ทุกสาขา",
		PrintTime:      time.Now().Format("23/04/2026 15:28:20"),
		TotalItems:     "1",
		GrandTotalCost: "1,404.00",
		Data: []DeadStockItem{
			{
				ProductCode: "11360-KYZ-T00",
				ProductName: "ฝ้ากรอบเครื่องด้านหลังซ้าย",
				Model:       "AFS125/KSF",
				Category:    "HP",
				Branch:      "RT",
				OnhandQty:   "10.00",
				StockQty:    "10.00",
				CostPrice:   "140.40",
				TotalCost:   "1,404.00",
				SellPrice:   "250.00",
				LastDate:    "10/02/2026",
			},
		},
	}

	err := GeneratePDF("./services/pdf_template/templates/Stock_Dead.html", data, "dead_stock_report.pdf")
	if err != nil {
		panic(err)
	}
}
