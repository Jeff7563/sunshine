package pdftem

import (
	"time"
)

// StockInReport โครงสร้างข้อมูลสำหรับรายงานการรับสินค้า
type StockInReport struct {
	CompanyName string
	ReportTitle string
	FromDate    string
	ToDate      string
	PrintTime   string
	Data        []StockInItem
}

type StockInItem struct {
	Branch         string
	ProductCode    string
	ProductName    string
	PONumber       string
	ReceiptNumber  string
	ReceiptDate    string
	DeliveryNumber string
	DeliveryDate   string
	InvoiceNumber  string
	Quantity       string
	CostPrice      string
	SellPrice      string
	Discount       string
	TotalPrice     string
	GroupCode      string
}

// ExportStockInExample สร้าง PDF ตัวอย่างรายงานการรับสินค้า
func ExportStockInExample() {
	data := StockInReport{
		CompanyName: "บริษัท อึ่งกุ่ยเฮงสกลนคร จำกัด",
		ReportTitle: "รายงานการรับสินค้า",
		FromDate:    "01/12/2025",
		ToDate:      "23/04/2026",
		PrintTime:   time.Now().Format("02/01/2006 15:04:05"),
		Data: []StockInItem{
			{
				Branch:         "01",
				ProductCode:    "IT00004",
				ProductName:    "หมึกดิสก์ EPSON",
				PONumber:       "01IP-251200238",
				ReceiptNumber:  "18/12/2025",
				ReceiptDate:    "09960",
				DeliveryNumber: "18/12/2025",
				DeliveryDate:   "09960",
				InvoiceNumber:  "18/12/2025",
				Quantity:       "6",
				CostPrice:      "210.28",
				SellPrice:      "0.00",
				Discount:       "0.00",
				TotalPrice:     "1,350.00",
				GroupCode:      "DP",
			},
		},
	}

	err := GeneratePDF("./services/pdf_template/templates/Stock_In_Report.html", data, "stock_in_report.pdf")
	if err != nil {
		panic(err)
	}
}
