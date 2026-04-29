package pdftem

import (
	"time"
)

// PromotionalItemsReport โครงสร้างข้อมูลสำหรับรายงานการเบิกของแถมและอุปกรณ์
type PromotionalItemsReport struct {
	CompanyName                string
	ReportTitle                string
	ProductStatus              string
	FromDate                   string
	ToDate                     string
	GroupBy                    string
	PrintTime                  string
	TotalItems                 string
	GrandTotalAmount           string
	GrandTotalCurrentCost      string
	GrandTotalCostAtWithdrawal string
	GrandTotalCost             string
	Groups                     []PromotionalItemsGroup
}

type PromotionalItemsGroup struct {
	WithdrawalNo             string
	CustomerName             string
	Items                    []PromotionalItem
	SubTotalAmount           string
	SubTotalCurrentCost      string
	SubTotalCostAtWithdrawal string
	SubTotalCost             string
}

type PromotionalItem struct {
	WithdrawalDate   string
	ProductCode      string
	ProductName      string
	ContractNo       string
	IsFree           string
	OrderQty         string
	WithdrawalQty    string
	UnitPrice        string
	TotalAmount      string
	CurrentCost      string
	CostAtWithdrawal string
	TotalCost        string
}

// ExportPromotionalItemsExample สร้าง PDF ตัวอย่างรายงานการเบิกของแถมและอุปกรณ์
func ExportPromotionalItemsExample() {
	data := PromotionalItemsReport{
		CompanyName:                "บริษัท อึ่งกุ่ยเฮงสกลนคร จำกัด",
		ReportTitle:                "รายงานการเบิกของแถมและอุปกรณ์",
		ProductStatus:              "ทุกสาขา",
		FromDate:                   "21/04/2026",
		ToDate:                     "23/04/2026",
		GroupBy:                    "ทุกสาขา",
		PrintTime:                  time.Now().Format("23/04/2026 13:04:29"),
		TotalItems:                 "15",
		GrandTotalAmount:           "3,330.00",
		GrandTotalCurrentCost:      "1,904.34",
		GrandTotalCostAtWithdrawal: "1,904.34",
		GrandTotalCost:             "1,904.34",
		Groups: []PromotionalItemsGroup{
			{
				WithdrawalNo: "01PC-260400104",
				CustomerName: "นางมาริรัตน ลูกทุพานิศ",
				Items: []PromotionalItem{
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR002",
						ProductName:      "หัตชม",
						ContractNo:       "01HF-260400069",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "500.00",
						TotalAmount:      "500.00",
						CurrentCost:      "397.43",
						CostAtWithdrawal: "397.43",
						TotalCost:        "397.43",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR000-0",
						ProductName:      "หมวกกันล็อครรมดา ตัวใบ CFT (L)",
						ContractNo:       "01HF-260400069",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "240.00",
						TotalAmount:      "240.00",
						CurrentCost:      "123.01",
						CostAtWithdrawal: "123.01",
						TotalCost:        "123.01",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR006",
						ProductName:      "กระเป๋าประประกา",
						ContractNo:       "01HF-260400069",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "60.00",
						TotalAmount:      "60.00",
						CurrentCost:      "38.06",
						CostAtWithdrawal: "38.06",
						TotalCost:        "38.06",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR014",
						ProductName:      "เสื้อแล็คกีด แว๊ก A",
						ContractNo:       "01HF-260400069",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "200.00",
						TotalAmount:      "200.00",
						CurrentCost:      "103.18",
						CostAtWithdrawal: "103.18",
						TotalCost:        "103.18",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR033-M",
						ProductName:      "ทางอนอนธนัยใยเมล็ด",
						ContractNo:       "01HF-260400069",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "80.00",
						TotalAmount:      "80.00",
						CurrentCost:      "35.89",
						CostAtWithdrawal: "35.89",
						TotalCost:        "35.89",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR046 W1101 3026",
						ProductName:      "กันชนรุ่น W1101 3026",
						ContractNo:       "01HF-260400069",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "100.00",
						TotalAmount:      "100.00",
						CurrentCost:      "48.00",
						CostAtWithdrawal: "48.00",
						TotalCost:        "48.00",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR047/1101 NEW",
						ProductName:      "ตะกร้าบั้งเล็ก เพื่อ รุ่นใหม่",
						ContractNo:       "01HF-260400069",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "150.00",
						TotalAmount:      "150.00",
						CurrentCost:      "94.10",
						CostAtWithdrawal: "94.10",
						TotalCost:        "94.10",
					},
				},
				SubTotalAmount:           "1,330.00",
				SubTotalCurrentCost:      "839.67",
				SubTotalCostAtWithdrawal: "839.67",
				SubTotalCost:             "839.67",
			},
			{
				WithdrawalNo: "01PC-260400105",
				CustomerName: "นางสาวคลีขตยา วรรลตาล",
				Items: []PromotionalItem{
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR000-VESPA-A",
						ProductName:      "หมวกกันล็อค SPEED",
						ContractNo:       "01HF-260400070",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "550.00",
						TotalAmount:      "550.00",
						CurrentCost:      "293.71",
						CostAtWithdrawal: "293.71",
						TotalCost:        "293.71",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR006",
						ProductName:      "กระเป๋าประประกา",
						ContractNo:       "01HF-260400070",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "60.00",
						TotalAmount:      "60.00",
						CurrentCost:      "38.06",
						CostAtWithdrawal: "38.06",
						TotalCost:        "38.06",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR014",
						ProductName:      "เสื้อแล็คกีด แว๊ก A",
						ContractNo:       "01HF-260400070",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "200.00",
						TotalAmount:      "200.00",
						CurrentCost:      "103.18",
						CostAtWithdrawal: "103.18",
						TotalCost:        "103.18",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR033-M",
						ProductName:      "ทางอนอนธนัยใยเมล็ด",
						ContractNo:       "01HF-260400070",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "80.00",
						TotalAmount:      "80.00",
						CurrentCost:      "35.89",
						CostAtWithdrawal: "35.89",
						TotalCost:        "35.89",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR072-M",
						ProductName:      "คาดีหน้าไขมนใน เซ็ปล",
						ContractNo:       "01HF-260400070",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "300.00",
						TotalAmount:      "300.00",
						CurrentCost:      "158.88",
						CostAtWithdrawal: "158.88",
						TotalCost:        "158.88",
					},
				},
				SubTotalAmount:           "1,190.00",
				SubTotalCurrentCost:      "629.72",
				SubTotalCostAtWithdrawal: "629.72",
				SubTotalCost:             "629.72",
			},
			{
				WithdrawalNo: "01PC-260400106",
				CustomerName: "นางสาวปพิณา แม่งทเช็ยส",
				Items: []PromotionalItem{
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR000-VESPA-A",
						ProductName:      "หมวกกันล็อค SPEED",
						ContractNo:       "01SC-260400030",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "550.00",
						TotalAmount:      "550.00",
						CurrentCost:      "293.71",
						CostAtWithdrawal: "293.71",
						TotalCost:        "293.71",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR006",
						ProductName:      "กระเป๋าประประกา",
						ContractNo:       "01SC-260400030",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "60.00",
						TotalAmount:      "60.00",
						CurrentCost:      "38.06",
						CostAtWithdrawal: "38.06",
						TotalCost:        "38.06",
					},
					{
						WithdrawalDate:   "21/04/2026",
						ProductCode:      "FR014",
						ProductName:      "เสื้อแล็คกีด แว๊ก A",
						ContractNo:       "01SC-260400030",
						IsFree:           "Y",
						OrderQty:         "1",
						WithdrawalQty:    "1",
						UnitPrice:        "200.00",
						TotalAmount:      "200.00",
						CurrentCost:      "103.18",
						CostAtWithdrawal: "103.18",
						TotalCost:        "103.18",
					},
				},
				SubTotalAmount:           "810.00",
				SubTotalCurrentCost:      "434.95",
				SubTotalCostAtWithdrawal: "434.95",
				SubTotalCost:             "434.95",
			},
		},
	}

	err := GeneratePDF("./services/pdf_template/templates/Promotional_Items_and_Equipment_Issuance_Report.html", data, "promotional_items_report.pdf")
	if err != nil {
		panic(err)
	}
}
