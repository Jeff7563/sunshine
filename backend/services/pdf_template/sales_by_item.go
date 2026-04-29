package pdftem

import (
	"fmt"
	"time"
)

type SalesByItemReport struct {
	CompanyName           string
	ReportTitle           string
	Branch                string
	FromDate              string
	ToDate                string
	PrintTime             string
	Groups                []SalesByItemGroup
	TotalItems            string
	GrandTotalQty         string
	GrandTotalDiscount    string
	GrandTotalAmount      string
	GrandTotalCostAtDate  string
	GrandTotalGrossProfit string
	GrandTotalLoss        string
	GrandTotalNetProfit   string
}

type SalesByItemGroup struct {
	BranchCode          string
	ProductCode         string
	ProductName         string
	CategoryCode        string
	BrandCode           string
	Items               []SalesByItem
	SubTotalQty         string
	SubTotalDiscount    string
	SubTotalAmount      string
	SubTotalCostAtDate  string
	SubTotalGrossProfit string
	SubTotalLoss        string
	SubTotalNetProfit   string
}

type SalesByItem struct {
	InvoiceNo    string
	InvoiceDate  string
	WithdrawalNo string
	JobNo        string
	CustomerCode string
	CustomerName string
	Quantity     string
	UnitPrice    string
	Discount     string
	TotalAmount  string
	CurrentCost  string
	CostAtDate   string
	GrossProfit  string
	Loss         string
	NetProfit    string
}

func ExportSalesByItemExample() {
	// Create example data
	data := SalesByItemReport{
		CompanyName: "บริษัท อึ่งกุ่ยเฮงสกลนคร จำกัด",
		ReportTitle: "รายการขายสินค้ารายตัว",
		Branch:      "01",
		FromDate:    "01/01/2567",
		ToDate:      "31/01/2567",
		PrintTime:   time.Now().Format("02/01/2006 15:04:05"),
		Groups: []SalesByItemGroup{
			{
				BranchCode:   "01",
				ProductCode:  "06430-KPH-900",
				ProductName:  "ชุดกำปั่นรุ่นใหม่",
				CategoryCode: "HP",
				BrandCode:    "ฮอนด้า",
				Items: []SalesByItem{
					{
						InvoiceNo:    "IV2567010001",
						InvoiceDate:  "05/01/2567",
						WithdrawalNo: "WD2567010001",
						JobNo:        "JB2567010001",
						CustomerCode: "C00001",
						CustomerName: "บริษัท ทดสอบ จำกัด",
						Quantity:     "2",
						UnitPrice:    "1,500.00",
						Discount:     "150.00",
						TotalAmount:  "2,850.00",
						CurrentCost:  "1,200.00",
						CostAtDate:   "1,150.00",
						GrossProfit:  "1,550.00",
						Loss:         "100.00",
						NetProfit:    "1,450.00",
					},
					{
						InvoiceNo:    "IV2567010002",
						InvoiceDate:  "07/01/2567",
						WithdrawalNo: "WD2567010002",
						JobNo:        "JB2567010002",
						CustomerCode: "C00002",
						CustomerName: "ร้านอะไหล่มอเตอร์ไซค์",
						Quantity:     "1",
						UnitPrice:    "1,500.00",
						Discount:     "0.00",
						TotalAmount:  "1,500.00",
						CurrentCost:  "1,200.00",
						CostAtDate:   "1,200.00",
						GrossProfit:  "300.00",
						Loss:         "0.00",
						NetProfit:    "300.00",
					},
				},
				SubTotalQty:         "3",
				SubTotalDiscount:    "150.00",
				SubTotalAmount:      "4,350.00",
				SubTotalCostAtDate:  "2,350.00",
				SubTotalGrossProfit: "1,850.00",
				SubTotalLoss:        "100.00",
				SubTotalNetProfit:   "1,750.00",
			},
			{
				BranchCode:   "01",
				ProductCode:  "44650-KVB-900",
				ProductName:  "ดุมล้อหน้า PCX",
				CategoryCode: "WH",
				BrandCode:    "ฮอนด้า",
				Items: []SalesByItem{
					{
						InvoiceNo:    "IV2567010003",
						InvoiceDate:  "10/01/2567",
						WithdrawalNo: "WD2567010003",
						JobNo:        "JB2567010003",
						CustomerCode: "C00003",
						CustomerName: "ศูนย์บริการมอเตอร์ไซค์",
						Quantity:     "5",
						UnitPrice:    "850.00",
						Discount:     "212.50",
						TotalAmount:  "4,037.50",
						CurrentCost:  "650.00",
						CostAtDate:   "650.00",
						GrossProfit:  "787.50",
						Loss:         "0.00",
						NetProfit:    "787.50",
					},
				},
				SubTotalQty:         "5",
				SubTotalDiscount:    "212.50",
				SubTotalAmount:      "4,037.50",
				SubTotalCostAtDate:  "3,250.00",
				SubTotalGrossProfit: "787.50",
				SubTotalLoss:        "0.00",
				SubTotalNetProfit:   "787.50",
			},
			{
				BranchCode:   "01",
				ProductCode:  "35130-KZR-600",
				ProductName:  "สวิทช์กุญแจ WAVE",
				CategoryCode: "EL",
				BrandCode:    "ฮอนด้า",
				Items: []SalesByItem{
					{
						InvoiceNo:    "IV2567010004",
						InvoiceDate:  "12/01/2567",
						WithdrawalNo: "WD2567010004",
						JobNo:        "JB2567010004",
						CustomerCode: "C00004",
						CustomerName: "ร้านซ่อมมอเตอร์ไซค์สกลนคร",
						Quantity:     "3",
						UnitPrice:    "320.00",
						Discount:     "48.00",
						TotalAmount:  "912.00",
						CurrentCost:  "250.00",
						CostAtDate:   "240.00",
						GrossProfit:  "192.00",
						Loss:         "30.00",
						NetProfit:    "162.00",
					},
					{
						InvoiceNo:    "IV2567010005",
						InvoiceDate:  "15/01/2567",
						WithdrawalNo: "WD2567010005",
						JobNo:        "JB2567010005",
						CustomerCode: "C00005",
						CustomerName: "บริษัท ขนส่งด่วน จำกัด",
						Quantity:     "10",
						UnitPrice:    "320.00",
						Discount:     "320.00",
						TotalAmount:  "2,880.00",
						CurrentCost:  "250.00",
						CostAtDate:   "250.00",
						GrossProfit:  "380.00",
						Loss:         "0.00",
						NetProfit:    "380.00",
					},
				},
				SubTotalQty:         "13",
				SubTotalDiscount:    "368.00",
				SubTotalAmount:      "3,792.00",
				SubTotalCostAtDate:  "3,140.00",
				SubTotalGrossProfit: "572.00",
				SubTotalLoss:        "30.00",
				SubTotalNetProfit:   "542.00",
			},
		},
		TotalItems:            "21",
		GrandTotalQty:         "21",
		GrandTotalDiscount:    "730.50",
		GrandTotalAmount:      "12,179.50",
		GrandTotalCostAtDate:  "8,740.00",
		GrandTotalGrossProfit: "3,209.50",
		GrandTotalLoss:        "130.00",
		GrandTotalNetProfit:   "3,079.50",
	}

	// Generate PDF
	err := GeneratePDF("./services/pdf_template/templates/Sales_by_Item_Report.html", data, "Sales_by_Item_Report.pdf")
	if err != nil {
		fmt.Printf("Error generating Sales by Item Report PDF: %v\n", err)
		return
	}

	fmt.Println("Sales by Item Report PDF generated successfully!")
}
