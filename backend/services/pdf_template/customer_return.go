package pdftem

import (
	"time"
)

// CustomerReturnReport โครงสร้างข้อมูลสำหรับรายงานสินค้าที่รับคืนจากลูกค้า
type CustomerReturnReport struct {
	CompanyName    string
	ReportTitle    string
	ProductStatus  string
	FromDate       string
	ToDate         string
	GroupBy        string
	PrintTime      string
	TotalItems     string
	TotalQuantity  string
	TotalVat       string
	GrandTotal     string
	GrandTotalCost string
	Data           []CustomerReturnItem
}

type CustomerReturnItem struct {
	ReturnNo       string
	ReturnDate     string
	CustomerCode   string
	CustomerName   string
	Employee       string
	InvoiceRef     string
	CreditNoteNo   string
	CreditNoteDate string
	ProductCode    string
	ProductName    string
	Quantity       string
	UnitPrice      string
	VatAmount      string
	SubTotal       string
	TotalAmount    string
	CostPerUnit    string
	TotalCost      string
}

// ExportCustomerReturnExample สร้าง PDF ตัวอย่างรายงานสินค้าที่รับคืนจากลูกค้า
func ExportCustomerReturnExample() {
	data := CustomerReturnReport{
		CompanyName:    "บริษัท อึ่งกุ่ยเฮงสกลนคร จำกัด",
		ReportTitle:    "รายงานสินค้าที่รับคืนจากลูกค้า",
		ProductStatus:  "ทุกสาขา",
		FromDate:       "01/04/2025",
		ToDate:         "23/04/2026",
		GroupBy:        "ทุกสาขา",
		PrintTime:      time.Now().Format("23/04/2026 15:56:22"),
		TotalItems:     "3",
		TotalQuantity:  "3.00",
		TotalVat:       "314.62",
		GrandTotal:     "605.00",
		GrandTotalCost: "314.62",
		Data: []CustomerReturnItem{
			{
				ReturnNo:       "01R1-230400001",
				ReturnDate:     "08/04/2023",
				CustomerCode:   "01ARS0022681",
				CustomerName:   "รุ่งนิมิตร ธันทรสตรรม",
				Employee:       "SP130 จินดาภัช วงศ์วิวัฒน์",
				InvoiceRef:     "01CD-230200004",
				CreditNoteNo:   "01CN-230400001",
				CreditNoteDate: "08/04/2023",
				ProductCode:    "08233-2MAKBZLT1",
				ProductName:    "น้ำมันเครื่อง แม่ก๊วนลีค",
				Quantity:       "1",
				UnitPrice:      "100.00",
				VatAmount:      "0.00",
				SubTotal:       "100.00",
				TotalAmount:    "100.00",
				CostPerUnit:    "80.55",
				TotalCost:      "80.55",
			},
			{
				ReturnNo:       "01R1-230400002",
				ReturnDate:     "08/04/2023",
				CustomerCode:   "01ARS0021491",
				CustomerName:   "ภัทราภา ประสิทสาร",
				Employee:       "SP130 จินดาภัช วงศ์วิวัฒน์",
				InvoiceRef:     "01CD-23100001+",
				CreditNoteNo:   "01CN-230400002",
				CreditNoteDate: "08/04/2023",
				ProductCode:    "1FPF4866Q1BL",
				ProductName:    "ตะกร้าใส่ลีค",
				Quantity:       "1",
				UnitPrice:      "105.00",
				VatAmount:      "0.00",
				SubTotal:       "105.00",
				TotalAmount:    "105.00",
				CostPerUnit:    "85.23",
				TotalCost:      "85.23",
			},
			{
				ReturnNo:       "01R1-230400003",
				ReturnDate:     "08/04/2023",
				CustomerCode:   "01ARS0022575",
				CustomerName:   "ชะรส ลู้จังขัลา",
				Employee:       "SP130 จินดาภัช วงศ์วิวัฒน์",
				InvoiceRef:     "01CS-230400055",
				CreditNoteNo:   "01CN-230400003",
				CreditNoteDate: "08/04/2023",
				ProductCode:    "50400-KZJ-T10",
				ProductName:    "มือถับที่เบาะ",
				Quantity:       "1",
				UnitPrice:      "400.00",
				VatAmount:      "0.00",
				SubTotal:       "400.00",
				TotalAmount:    "400.00",
				CostPerUnit:    "228.84",
				TotalCost:      "228.84",
			},
		},
	}

	err := GeneratePDF("./services/pdf_template/templates/Customer_Return_Report.html", data, "customer_return_report.pdf")
	if err != nil {
		panic(err)
	}
}
