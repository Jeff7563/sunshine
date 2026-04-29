package pdftem

import (
	"time"
)

// BackOrderReport โครงสร้างข้อมูลสำหรับรายงานสินค้า Back Order
type BackOrderReport struct {
	CompanyName       string
	ReportTitle       string
	ProductStatus     string
	FromDate          string
	ToDate            string
	GroupBy           string
	PrintTime         string
	TotalItems        string
	TotalRequestedQty string
	TotalBalanceQty   string
	GrandTotalValue   string
	Data              []BackOrderItem
}

type BackOrderItem struct {
	Branch         string
	WithdrawalNo   string
	WithdrawalDate string
	CustomerCode   string
	CustomerName   string
	ProductCode    string
	ProductName    string
	RequestedQty   string
	BalanceQty     string
	UnitPrice      string
	TotalValue     string
	ReceiptNo      string
	Employee       string
	Status         string
}

// ExportBackOrderExample สร้าง PDF ตัวอย่างรายงานสินค้า Back Order
func ExportBackOrderExample() {
	data := BackOrderReport{
		CompanyName:       "บริษัท อึ่งกุ่ยเฮงสกลนคร จำกัด",
		ReportTitle:       "รายงานสินค้า Back Order",
		ProductStatus:     "ทั้งหมด",
		FromDate:          "01/01/2026",
		ToDate:            "29/04/2026",
		GroupBy:           "ทุกสาขา",
		PrintTime:         time.Now().Format("29/04/2026 16:00:00"),
		TotalItems:        "5",
		TotalRequestedQty: "5.00",
		TotalBalanceQty:   "5.00",
		GrandTotalValue:   "3,146.00",
		Data: []BackOrderItem{
			{
				Branch:         "01",
				WithdrawalNo:   "01PS-251000213",
				WithdrawalDate: "04/10/2025",
				CustomerCode:   "01A163001217",
				CustomerName:   "ชลรินทร์ พิชิตพาที",
				ProductCode:    "90739LYE0000",
				ProductName:    "นัต-เซส 8MM สกรูดำ M8X1.25 (90736-LEV3-000)",
				RequestedQty:   "1.00",
				BalanceQty:     "1.00",
				UnitPrice:      "0.00",
				TotalValue:     "0.00",
				ReceiptNo:      "01JB",
				Employee:       "STY40",
				Status:         "3",
			},
			{
				Branch:         "01",
				WithdrawalNo:   "01PS-251060837",
				WithdrawalDate: "15/10/2025",
				CustomerCode:   "11A180300444",
				CustomerName:   "กชกร ธารทอง",
				ProductCode:    "54401LY8T0000",
				ProductName:    "ชุดเฟืองประกอบด้านหน้า DAT BLUE CORE ตุ่ม 12",
				RequestedQty:   "1.00",
				BalanceQty:     "1.00",
				UnitPrice:      "160.00",
				TotalValue:     "160.00",
				ReceiptNo:      "03JB",
				Employee:       "SKY60",
				Status:         "3",
			},
			{
				Branch:         "09",
				WithdrawalNo:   "09PS-11300552",
				WithdrawalDate: "09/11/2025",
				CustomerCode:   "14A180301567",
				CustomerName:   "นางสาว เขียว",
				ProductCode:    "54B011YD000",
				ProductName:    "ล้อมอเตอร์สตาร์ท",
				RequestedQty:   "1.00",
				BalanceQty:     "1.00",
				UnitPrice:      "70.00",
				TotalValue:     "70.00",
				ReceiptNo:      "10A21",
				Employee:       "SKY21",
				Status:         "1",
			},
			{
				Branch:         "14",
				WithdrawalNo:   "14PS-301300398",
				WithdrawalDate: "31/12/2025",
				CustomerCode:   "11A163002088",
				CustomerName:   "ธนกฤต วารังกา",
				RequestedQty:   "1.00",
				BalanceQty:     "1.00",
				UnitPrice:      "150.00",
				TotalValue:     "150.00",
				ReceiptNo:      "LAO",
				Employee:       "STY48",
				Status:         "3",
			},
			{
				Branch:         "RT",
				WithdrawalNo:   "09PS-260301100",
				WithdrawalDate: "23/09/2026",
				CustomerCode:   "1CT-260100001",
				CustomerName:   "ณัฐณิชา คำสิงห์",
				ProductCode:    "90009JCT10001",
				ProductName:    "สะโพก LINK สแตนเลส อันมิงเล็ก (10000-JCT10-X02 XR-NTB",
				RequestedQty:   "1.00",
				BalanceQty:     "1.00",
				UnitPrice:      "2,766.00",
				TotalValue:     "2,766.00",
				ReceiptNo:      "STY48",
				Employee:       "STY48",
				Status:         "3",
			},
		},
	}

	err := GeneratePDF("./services/pdf_template/templates/back_order.html", data, "back_order_report.pdf")
	if err != nil {
		panic(err)
	}
}
