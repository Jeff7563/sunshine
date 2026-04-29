package pdftem

import (
	"time"
)

// ImproveProductBalanceReport โครงสร้างข้อมูลสำหรับรายงานการปรับปรุงยอดสินค้า
type ImproveProductBalanceReport struct {
	CompanyName      string
	ReportTitle      string
	ProductStatus    string
	FromDate         string
	ToDate           string
	GroupBy          string
	PrintTime        string
	TotalItems       string
	TotalAdjustedQty string
	GrandTotalValue  string
	Data             []ImproveProductBalanceItem
}

type ImproveProductBalanceItem struct {
	Date         string
	DocumentNo   string
	ProductCode  string
	ProductName  string
	Brand        string
	BranchCode   string
	AdjustedQty  string
	CostPrice    string
	TotalValue   string
	AdjusterCode string
}

// ExportImproveProductBalanceExample สร้าง PDF ตัวอย่างรายงานการปรับปรุงยอดสินค้า
func ExportImproveProductBalanceExample() {
	data := ImproveProductBalanceReport{
		CompanyName:      "บริษัท อึ่งกุ่ยเฮงสกลนคร จำกัด",
		ReportTitle:      "รายงานการปรับปรุงยอดสินค้า",
		ProductStatus:    "ทั้งหมด",
		FromDate:         "01/01/2026",
		ToDate:           "29/04/2026",
		GroupBy:          "ทุกสาขา",
		PrintTime:        time.Now().Format("29/04/2026 15:30:00"),
		TotalItems:       "3",
		TotalAdjustedQty: "25.00",
		GrandTotalValue:  "15,250.00",
		Data: []ImproveProductBalanceItem{
			{
				Date:         "15/01/2026",
				DocumentNo:   "ADJ2026001",
				ProductCode:  "11360-KYZ-T00",
				ProductName:  "ฝ้ากรอบเครื่องด้านหลังซ้าย",
				Brand:        "Honda",
				BranchCode:   "RT01",
				AdjustedQty:  "10.00",
				CostPrice:    "500.00",
				TotalValue:   "5,000.00",
				AdjusterCode: "ADM001",
			},
			{
				Date:         "20/02/2026",
				DocumentNo:   "ADJ2026002",
				ProductCode:  "22450-KVB-T01",
				ProductName:  "ชุดคลัทช์",
				Brand:        "Honda",
				BranchCode:   "RT02",
				AdjustedQty:  "5.00",
				CostPrice:    "850.00",
				TotalValue:   "4,250.00",
				AdjusterCode: "ADM002",
			},
			{
				Date:         "10/03/2026",
				DocumentNo:   "ADJ2026003",
				ProductCode:  "33410-KZL-T00",
				ProductName:  "ไฟหน้า LED",
				Brand:        "Yamaha",
				BranchCode:   "RT01",
				AdjustedQty:  "10.00",
				CostPrice:    "600.00",
				TotalValue:   "6,000.00",
				AdjusterCode: "ADM001",
			},
		},
	}

	err := GeneratePDF("./services/pdf_template/templates/Improve_product_balance.html", data, "improve_product_balance_report.pdf")
	if err != nil {
		panic(err)
	}
}
