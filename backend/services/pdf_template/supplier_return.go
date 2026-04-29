package pdftem

import (
	"time"
)

// SupplierReturnReport โครงสร้างข้อมูลสำหรับรายงานการส่งคืนสินค้าให้กับผู้จำหน่าย
type SupplierReturnReport struct {
	CompanyName       string
	ReportTitle       string
	ProductStatus     string
	FromDate          string
	ToDate            string
	GroupBy           string
	PrintTime         string
	TotalItems        string
	TotalQuantity     string
	TotalProductValue string
	TotalTax          string
	GrandTotalAmount  string
	Data              []SupplierReturnItem
}

type SupplierReturnItem struct {
	Branch         string
	ProductCode    string
	ProductName    string
	SupplierCode   string
	ReturnNo       string
	ReturnDate     string
	CreditNoteNo   string
	CreditNoteDate string
	InvoiceRef     string
	Quantity       string
	UnitPrice      string
	ProductValue   string
	Tax            string
	TotalAmount    string
}

// ExportSupplierReturnExample สร้าง PDF ตัวอย่างรายงานการส่งคืนสินค้าให้กับผู้จำหน่าย
func ExportSupplierReturnExample() {
	data := SupplierReturnReport{
		CompanyName:       "บริษัท อึ่งกุ่ยเฮงสกลนคร จำกัด",
		ReportTitle:       "รายงานการส่งคืนสินค้าให้กับผู้จำหน่าย",
		ProductStatus:     "ทั้งหมด",
		FromDate:          "01/01/2026",
		ToDate:            "29/04/2026",
		GroupBy:           "ทุกสาขา",
		PrintTime:         time.Now().Format("29/04/2026 16:15:00"),
		TotalItems:        "3",
		TotalQuantity:     "8.00",
		TotalProductValue: "4,500.00",
		TotalTax:          "315.00",
		GrandTotalAmount:  "4,815.00",
		Data: []SupplierReturnItem{
			{
				Branch:         "01",
				ProductCode:    "11360-KYZ-T00",
				ProductName:    "ฝ้ากรอบเครื่องด้านหลังซ้าย",
				SupplierCode:   "SUP001",
				ReturnNo:       "RET-2026-001",
				ReturnDate:     "15/01/2026",
				CreditNoteNo:   "CN-2026-001",
				CreditNoteDate: "16/01/2026",
				InvoiceRef:     "INV-2025-1234",
				Quantity:       "5.00",
				UnitPrice:      "500.00",
				ProductValue:   "2,500.00",
				Tax:            "175.00",
				TotalAmount:    "2,675.00",
			},
			{
				Branch:         "02",
				ProductCode:    "22450-KVB-T01",
				ProductName:    "ชุดคลัทช์",
				SupplierCode:   "SUP002",
				ReturnNo:       "RET-2026-002",
				ReturnDate:     "20/02/2026",
				CreditNoteNo:   "CN-2026-002",
				CreditNoteDate: "21/02/2026",
				InvoiceRef:     "INV-2025-5678",
				Quantity:       "2.00",
				UnitPrice:      "850.00",
				ProductValue:   "1,700.00",
				Tax:            "119.00",
				TotalAmount:    "1,819.00",
			},
			{
				Branch:         "03",
				ProductCode:    "33410-KZL-T00",
				ProductName:    "ไฟหน้า LED",
				SupplierCode:   "SUP001",
				ReturnNo:       "RET-2026-003",
				ReturnDate:     "10/03/2026",
				CreditNoteNo:   "CN-2026-003",
				CreditNoteDate: "11/03/2026",
				InvoiceRef:     "INV-2025-9012",
				Quantity:       "1.00",
				UnitPrice:      "300.00",
				ProductValue:   "300.00",
				Tax:            "21.00",
				TotalAmount:    "321.00",
			},
		},
	}

	err := GeneratePDF("./services/pdf_template/templates/Report_on_returned_to_the_supplier.html", data, "supplier_return_report.pdf")
	if err != nil {
		panic(err)
	}
}
