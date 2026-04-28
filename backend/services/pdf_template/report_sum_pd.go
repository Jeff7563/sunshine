package pdftem

import (
	"fmt"
)

// ReportSumPdItem โครงสร้างข้อมูลแต่ละแถวในรายงานสรุปการขับขี้ค้า
type ReportSumPdItem struct {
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

// ReportSumPd โครงสร้างข้อมูลสำหรับรายงานสรุปการขับขี้ค้า
type ReportSumPd struct {
	CompanyName    string
	ReportTitle    string
	ProductStatus  string
	FromDate       string
	ToDate         string
	GroupBy        string
	PrintTime      string
	TotalItems     string
	GrandTotalCost string
	Data           []ReportSumPdItem
}

// ExportReportSumPdExample สร้างตัวอย่างรายงานสรุปการขับขี้ค้า
func ExportReportSumPdExample() error {
	fmt.Println("4. Generating Report Sum PD...")

	// ข้อมูลตัวอย่าง
	data := ReportSumPd{
		CompanyName:    "บริษัท ซันชายน์เสง สิสชิง จำกัด",
		ReportTitle:    "รายงานสรุปการขับขี้ค้า (รช)",
		ProductStatus:  "ทั้งหมด",
		FromDate:       "01/04/2025",
		ToDate:         "15/04/2026",
		GroupBy:        "ยี่ห้อ รุ่น แบบ สี ขนาด กลุ่มสินค้า",
		PrintTime:      "15/04/2026 13:43:24",
		TotalItems:     "5",
		GrandTotalCost: "726,000.00",
		Data: []ReportSumPdItem{
			{
				ProductCode: "01",
				ProductName: "01",
				Model:       "W01",
				Category:    "HONDA",
				Branch:      "AFS110MCFR",
				OnhandQty:   "3TH",
				StockQty:    "ดำแดง",
				CostPrice:   "110 301",
				TotalCost:   "5",
				SellPrice:   "214,018.67",
				LastDate:    "14,981.33",
			},
			{
				ProductCode: "01",
				ProductName: "01",
				Model:       "W01",
				Category:    "HONDA",
				Branch:      "AFS110MCFR",
				OnhandQty:   "3TH",
				StockQty:    "แดง",
				CostPrice:   "109.1300",
				TotalCost:   "1",
				SellPrice:   "39,252.34",
				LastDate:    "2,747.66",
			},
			{
				ProductCode: "01",
				ProductName: "01",
				Model:       "W01",
				Category:    "HONDA",
				Branch:      "AFS110MCFR",
				OnhandQty:   "3TH",
				StockQty:    "แดง",
				CostPrice:   "110 301",
				TotalCost:   "7",
				SellPrice:   "299,999.97",
				LastDate:    "21,000.03",
			},
			{
				ProductCode: "01",
				ProductName: "01",
				Model:       "W01",
				Category:    "HONDA",
				Branch:      "AFS110MCFR",
				OnhandQty:   "3TH",
				StockQty:    "เทาดำ",
				CostPrice:   "110 300",
				TotalCost:   "1",
				SellPrice:   "39,252.34",
				LastDate:    "2,747.66",
			},
			{
				ProductCode: "01",
				ProductName: "01",
				Model:       "W01",
				Category:    "HONDA",
				Branch:      "AFS110MCFR",
				OnhandQty:   "3TH",
				StockQty:    "น้ำเงิน",
				CostPrice:   "110 301",
				TotalCost:   "2",
				SellPrice:   "85,981.30",
				LastDate:    "6,018.70",
			},
		},
	}

	err := GeneratePDF("./services/pdf_template/templates/Report_sum_pd.html", data, "report_sum_pd.pdf")
	if err != nil {
		return fmt.Errorf("error generating report sum pd: %w", err)
	}

	fmt.Println("   ✓ report_sum_pd.pdf generated!")
	return nil
}
