package pdftem

import (
	"time"
)

// ProductTransferReport โครงสร้างข้อมูลสำหรับรายงานการโอนสินค้า
type ProductTransferReport struct {
	CompanyName      string
	ReportTitle      string
	ProductStatus    string
	FromDate         string
	ToDate           string
	GroupBy          string
	PrintTime        string
	TotalItems       string
	TotalQuantity    string
	GrandTotalValue  string
	TotalReceivedQty string
	Data             []ProductTransferItem
}

type ProductTransferItem struct {
	FromBranch   string
	ToBranch     string
	TransferDate string
	TransferNo   string
	ModelCode    string
	ProductCode  string
	ProductName  string
	Quantity     string
	UnitPrice    string
	TotalValue   string
	ReceiptNo    string
	ReceiverCode string
	ReceivedQty  string
}

// ExportProductTransferExample สร้าง PDF ตัวอย่างรายงานการโอนสินค้า
func ExportProductTransferExample() {
	data := ProductTransferReport{
		CompanyName:      "บริษัท อึ่งกุ่ยเฮงสกลนคร จำกัด",
		ReportTitle:      "รายงานการโอนสินค้า",
		ProductStatus:    "ทั้งหมด",
		FromDate:         "01/04/2026",
		ToDate:           "29/04/2026",
		GroupBy:          "ทุกสาขา",
		PrintTime:        time.Now().Format("29/04/2026 15:45:00"),
		TotalItems:       "3",
		TotalQuantity:    "3.00",
		GrandTotalValue:  "232.05",
		TotalReceivedQty: "3.00",
		Data: []ProductTransferItem{
			{
				FromBranch:   "01",
				ToBranch:     "05",
				TransferDate: "18/04/2026",
				TransferNo:   "OUTF-260400300",
				ModelCode:    "SP137",
				ProductCode:  "23100-K25F-T01",
				ProductName:  "ชาโคทน",
				Quantity:     "1.00",
				UnitPrice:    "232.05",
				TotalValue:   "232.05",
				ReceiptNo:    "04TF-260400010",
				ReceiverCode: "SJ.416",
				ReceivedQty:  "1.00",
			},
			{
				FromBranch:   "01",
				ToBranch:     "03",
				TransferDate: "20/04/2026",
				TransferNo:   "OUTF-260400350",
				ModelCode:    "SP142",
				ProductCode:  "11360-KYZ-T00",
				ProductName:  "ฝ้ากรอบเครื่องด้านหลังซ้าย",
				Quantity:     "1.00",
				UnitPrice:    "140.40",
				TotalValue:   "140.40",
				ReceiptNo:    "03TF-260400025",
				ReceiverCode: "SJ.320",
				ReceivedQty:  "1.00",
			},
			{
				FromBranch:   "02",
				ToBranch:     "01",
				TransferDate: "25/04/2026",
				TransferNo:   "OUTF-260400400",
				ModelCode:    "SP150",
				ProductCode:  "22450-KVB-T01",
				ProductName:  "ชุดคลัทช์",
				Quantity:     "1.00",
				UnitPrice:    "850.00",
				TotalValue:   "850.00",
				ReceiptNo:    "01TF-260400045",
				ReceiverCode: "SJ.105",
				ReceivedQty:  "1.00",
			},
		},
	}

	err := GeneratePDF("./services/pdf_template/templates/Product_transfer_report.html", data, "product_transfer_report.pdf")
	if err != nil {
		panic(err)
	}
}
