package pdftem

import (
	"time"
)

// StockCardReport โครงสร้างข้อมูลสำหรับรายงานบัตรสินค้าด้วยวิธีต้นทุนเฉลี่ย
type StockCardReport struct {
	CompanyName    string
	InactivePeriod string
	PrintTime      string
	TotalItems     string
	GrandTotalCost string
	Data           []StockCardItem
}

type StockCardItem struct {
	BranchCode     string // รหัสสาขา
	DocumentDate   string // วันที่เอกสาร
	ProductCode    string // รหัสสินค้า
	ReceiveQty     string // รับเข้า
	ProductName    string // ชื่อสินค้า
	IssueQty       string // จ่ายออก
	PayableQty     string // รายงานตามยอดจ่ายได้
	BalanceQty     string // ยอดคงเหลือ
	EmployeeCode   string // รหัสพนักงาน
	CustomerCode   string // รหัสลูกค้า
	DocumentNumber string // เลขที่เอกสาร
	BroughtForward string // ยอดยกมา
	RequisitionNo  string // เลขที่ใบเบิก
	InvoiceNo      string // เลขที่ใบกำกับ
	InvoiceDate    string // วันที่ใบกำกับ
	JobNo          string // เลขที่ JOB
	Status         string // สถานะ
	WorkDateTime   string // วันที่-เวลาทำงาน
}

// ExportStockCardExample ตัวอย่างการสร้าง Stock Card Report
func ExportStockCardExample() error {
	data := StockCardReport{
		CompanyName:    "บริษัท ซันไชน์ จำกัด",
		InactivePeriod: "01/12/2025 - 23/04/2026",
		PrintTime:      time.Now().Format("02/01/2006 15:04:05"),
		TotalItems:     "5",
		GrandTotalCost: "125,000.00",
		Data: []StockCardItem{
			{
				BranchCode:     "001",
				DocumentDate:   "15/01/2026",
				ProductCode:    "P001",
				ReceiveQty:     "50",
				ProductName:    "สินค้า A",
				IssueQty:       "",
				PayableQty:     "50",
				BalanceQty:     "50",
				EmployeeCode:   "E001",
				CustomerCode:   "",
				DocumentNumber: "DOC-001",
				BroughtForward: "0",
				RequisitionNo:  "",
				InvoiceNo:      "",
				InvoiceDate:    "",
				JobNo:          "",
				Status:         "รับเข้า",
				WorkDateTime:   "15/01/2026 10:30:00",
			},
			{
				BranchCode:     "001",
				DocumentDate:   "20/01/2026",
				ProductCode:    "P001",
				ReceiveQty:     "",
				ProductName:    "สินค้า A",
				IssueQty:       "10",
				PayableQty:     "40",
				BalanceQty:     "40",
				EmployeeCode:   "E002",
				CustomerCode:   "C001",
				DocumentNumber: "DOC-002",
				BroughtForward: "50",
				RequisitionNo:  "REQ-001",
				InvoiceNo:      "INV-001",
				InvoiceDate:    "20/01/2026",
				JobNo:          "JOB-001",
				Status:         "จ่ายออก",
				WorkDateTime:   "20/01/2026 14:20:00",
			},
			{
				BranchCode:     "002",
				DocumentDate:   "25/01/2026",
				ProductCode:    "P002",
				ReceiveQty:     "100",
				ProductName:    "สินค้า B",
				IssueQty:       "",
				PayableQty:     "100",
				BalanceQty:     "100",
				EmployeeCode:   "E003",
				CustomerCode:   "",
				DocumentNumber: "DOC-003",
				BroughtForward: "0",
				RequisitionNo:  "",
				InvoiceNo:      "",
				InvoiceDate:    "",
				JobNo:          "",
				Status:         "รับเข้า",
				WorkDateTime:   "25/01/2026 09:15:00",
			},
			{
				BranchCode:     "002",
				DocumentDate:   "28/01/2026",
				ProductCode:    "P002",
				ReceiveQty:     "",
				ProductName:    "สินค้า B",
				IssueQty:       "30",
				PayableQty:     "70",
				BalanceQty:     "70",
				EmployeeCode:   "E004",
				CustomerCode:   "C002",
				DocumentNumber: "DOC-004",
				BroughtForward: "100",
				RequisitionNo:  "REQ-002",
				InvoiceNo:      "INV-002",
				InvoiceDate:    "28/01/2026",
				JobNo:          "JOB-002",
				Status:         "จ่ายออก",
				WorkDateTime:   "28/01/2026 16:45:00",
			},
			{
				BranchCode:     "001",
				DocumentDate:   "05/02/2026",
				ProductCode:    "P003",
				ReceiveQty:     "75",
				ProductName:    "สินค้า C",
				IssueQty:       "",
				PayableQty:     "75",
				BalanceQty:     "75",
				EmployeeCode:   "E001",
				CustomerCode:   "",
				DocumentNumber: "DOC-005",
				BroughtForward: "0",
				RequisitionNo:  "",
				InvoiceNo:      "",
				InvoiceDate:    "",
				JobNo:          "",
				Status:         "รับเข้า",
				WorkDateTime:   "05/02/2026 11:00:00",
			},
		},
	}

	templatePath := "./services/pdf_template/templates/Stock_Card_Report_using_Average_Cost_Method.html"
	outputPath := "./stock_card_report.pdf"

	return GeneratePDF(templatePath, data, outputPath)
}
