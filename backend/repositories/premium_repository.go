package repositories

import (
	"fmt"
	"sort"
	"strings"
	"sunshine/database"
	accountsentities "sunshine/entities/accounts"
	premiumsentities "sunshine/entities/premiums"
	sellentities "sunshine/entities/sell"
	stockentities "sunshine/entities/stock"
	"time"
)

type PremiumRepository struct{}

type PremiumMovementReportRow struct {
	SaleID        int     `json:"sale_id"`
	StockID       int     `json:"stock_id"`
	ItemCode      string  `json:"item_code"`
	ItemName      string  `json:"item_name"`
	ContractNo    string  `json:"contract_no"`
	CustomerName  string  `json:"customer_name"`
	WarehouseName string  `json:"warehouse_name"`
	BranchName    string  `json:"branch_name"`
	SellAmount    int     `json:"sell_amount"`
	SellPrice     float64 `json:"sell_price"`
	SellDateTime  string  `json:"sell_date_time"`
}

type PremiumPendingOutOfStockRow struct {
	StockID       int    `json:"stock_id"`
	ItemCode      string `json:"item_code"`
	ItemName      string `json:"item_name"`
	ContractNo    string `json:"contract_no"`
	CustomerName  string `json:"customer_name"`
	WarehouseName string `json:"warehouse_name"`
	BranchName    string `json:"branch_name"`
	CurrentStock  int    `json:"current_stock"`
	SoldLast30d   int    `json:"sold_last_30d"`
	StockGap      int    `json:"stock_gap"`
	Status        string `json:"status"`
}

type PremiumNonMovingRow struct {
	StockID           int    `json:"stock_id"`
	ItemCode          string `json:"item_code"`
	ItemName          string `json:"item_name"`
	WarehouseName     string `json:"warehouse_name"`
	BranchName        string `json:"branch_name"`
	Quantity          int    `json:"quantity"`
	LastMovementAt    string `json:"last_movement_at"`
	DaysWithoutMotion int    `json:"days_without_motion"`
	Status            string `json:"status"`
}

type PremiumReportSummary struct {
	MovementCount          int `json:"movement_count"`
	PendingOutOfStockCount int `json:"pending_out_of_stock_count"`
	NonMovingCount         int `json:"non_moving_count"`
}

type PremiumReportsOverview struct {
	Summary           PremiumReportSummary          `json:"summary"`
	MovementHistory   []PremiumMovementReportRow    `json:"movement_history"`
	PendingOutOfStock []PremiumPendingOutOfStockRow `json:"pending_out_of_stock"`
	NonMoving         []PremiumNonMovingRow         `json:"non_moving"`
}

func NewPremiumRepository() *PremiumRepository {
	return &PremiumRepository{}
}

func (r *PremiumRepository) GetAllPremiums() ([]premiumsentities.Premiums, error) {
	var items []premiumsentities.Premiums
	err := database.PG.Find(&items).Error
	return items, err
}

func (r *PremiumRepository) GetPremiumByID(id int) (*premiumsentities.Premiums, error) {
	var p premiumsentities.Premiums
	err := database.PG.First(&p, id).Error
	return &p, err
}

func (r *PremiumRepository) CreatePremium(p *premiumsentities.Premiums) error {
	return database.PG.Create(p).Error
}

func (r *PremiumRepository) UpdatePremium(p *premiumsentities.Premiums) error {
	return database.PG.Save(p).Error
}

func (r *PremiumRepository) DeletePremium(id int) error {
	return database.PG.Delete(&premiumsentities.Premiums{}, id).Error
}

func parseSellTime(raw string, fallback time.Time) time.Time {
	raw = strings.TrimSpace(raw)
	if raw != "" {
		layouts := []string{
			time.RFC3339,
			"2006-01-02 15:04:05",
			"2006-01-02T15:04:05",
			"2006-01-02",
		}
		for _, layout := range layouts {
			if t, err := time.Parse(layout, raw); err == nil {
				return t
			}
		}
	}
	if !fallback.IsZero() {
		return fallback
	}
	return time.Now()
}

func buildContractNo(saleID int, stockID int) string {
	if saleID > 0 {
		return fmt.Sprintf("CT-SL-%06d", saleID)
	}
	if stockID > 0 {
		return fmt.Sprintf("CT-ST-%06d", stockID)
	}
	return "CT-UNKNOWN"
}

func (r *PremiumRepository) GetReportsOverview() (*PremiumReportsOverview, error) {
	var stockItems []stockentities.StockItem
	if err := database.PG.Preload("Warehouse").Preload("Warehouse.Branch").Find(&stockItems).Error; err != nil {
		return nil, err
	}

	var sales []sellentities.Sell
	if err := database.PG.Order("SellID DESC").Find(&sales).Error; err != nil {
		return nil, err
	}

	type stockMeta struct {
		code      string
		name      string
		warehouse string
		branch    string
		quantity  int
		createdAt time.Time
	}

	metaByStockID := make(map[int]stockMeta, len(stockItems))
	for _, item := range stockItems {
		warehouseName := "-"
		branchName := "-"
		if item.Warehouse != nil {
			warehouseName = item.Warehouse.WarehouseName
			if item.Warehouse.Branch != nil {
				branchName = item.Warehouse.Branch.BranchName
			}
		}
		metaByStockID[item.StockID] = stockMeta{
			code:      item.ItemCode,
			name:      item.ItemName,
			warehouse: warehouseName,
			branch:    branchName,
			quantity:  item.Quantity,
			createdAt: item.CreatedAt,
		}
	}

	now := time.Now()
	thirtyDaysAgo := now.AddDate(0, 0, -30)

	accountNameByID := map[int]string{}
	accIDSet := map[int]struct{}{}
	for _, sale := range sales {
		if sale.AccID > 0 {
			accIDSet[sale.AccID] = struct{}{}
		}
	}
	if len(accIDSet) > 0 {
		accIDs := make([]int, 0, len(accIDSet))
		for id := range accIDSet {
			accIDs = append(accIDs, id)
		}

		var accounts []accountsentities.Account
		if err := database.GetAccountDB().Where("AccID IN ?", accIDs).Find(&accounts).Error; err == nil {
			for _, acc := range accounts {
				name := strings.TrimSpace(strings.TrimSpace(acc.AccFname) + " " + strings.TrimSpace(acc.AccLname))
				if name == "" {
					name = strings.TrimSpace(acc.AccUser)
				}
				if name == "" {
					name = "-"
				}
				accountNameByID[acc.AccID] = name
			}
		}
	}

	soldLast30d := map[int]int{}
	soldTotal := map[int]int{}
	lastMovementAt := map[int]time.Time{}
	latestSaleByStockID := map[int]sellentities.Sell{}
	movements := make([]PremiumMovementReportRow, 0, len(sales))

	for _, sale := range sales {
		soldAt := parseSellTime(sale.SellDateTime, sale.CreatedAt)
		meta, ok := metaByStockID[sale.StockID]
		if !ok {
			meta = stockMeta{code: "-", name: "Unknown stock item", warehouse: "-", branch: "-", quantity: 0}
		}

		soldTotal[sale.StockID] += sale.SellAmount
		if soldAt.After(thirtyDaysAgo) {
			soldLast30d[sale.StockID] += sale.SellAmount
		}
		if soldAt.After(lastMovementAt[sale.StockID]) {
			lastMovementAt[sale.StockID] = soldAt
			latestSaleByStockID[sale.StockID] = sale
		}

		contractNo := buildContractNo(sale.SellID, sale.StockID)
		customerName := accountNameByID[sale.AccID]
		if customerName == "" {
			customerName = "-"
		}

		movements = append(movements, PremiumMovementReportRow{
			SaleID:        sale.SellID,
			StockID:       sale.StockID,
			ItemCode:      meta.code,
			ItemName:      meta.name,
			ContractNo:    contractNo,
			CustomerName:  customerName,
			WarehouseName: meta.warehouse,
			BranchName:    meta.branch,
			SellAmount:    sale.SellAmount,
			SellPrice:     sale.SellPrice,
			SellDateTime:  soldAt.Format(time.RFC3339),
		})
	}

	sort.Slice(movements, func(i, j int) bool {
		return movements[i].SellDateTime > movements[j].SellDateTime
	})
	if len(movements) > 100 {
		movements = movements[:100]
	}

	pendingRows := make([]PremiumPendingOutOfStockRow, 0)
	nonMovingRows := make([]PremiumNonMovingRow, 0)

	for stockID, meta := range metaByStockID {
		recentSold := soldLast30d[stockID]
		currentStock := meta.quantity

		if recentSold > currentStock || (currentStock <= 0 && soldTotal[stockID] > 0) {
			latestSale := latestSaleByStockID[stockID]
			contractNo := buildContractNo(latestSale.SellID, stockID)
			customerName := accountNameByID[latestSale.AccID]
			if customerName == "" {
				customerName = "-"
			}

			gap := recentSold - currentStock
			if gap < 0 {
				gap = 0
			}
			status := "Low stock risk"
			if currentStock <= 0 {
				status = "Out of stock"
			}

			pendingRows = append(pendingRows, PremiumPendingOutOfStockRow{
				StockID:       stockID,
				ItemCode:      meta.code,
				ItemName:      meta.name,
				ContractNo:    contractNo,
				CustomerName:  customerName,
				WarehouseName: meta.warehouse,
				BranchName:    meta.branch,
				CurrentStock:  currentStock,
				SoldLast30d:   recentSold,
				StockGap:      gap,
				Status:        status,
			})
		}

		if currentStock <= 0 {
			continue
		}

		movementAt := lastMovementAt[stockID]
		if movementAt.IsZero() {
			movementAt = meta.createdAt
		}
		days := int(now.Sub(movementAt).Hours() / 24)
		if days < 30 {
			continue
		}

		status := "Needs clearance"
		if days >= 90 {
			status = "Long pending risk"
		}

		nonMovingRows = append(nonMovingRows, PremiumNonMovingRow{
			StockID:           stockID,
			ItemCode:          meta.code,
			ItemName:          meta.name,
			WarehouseName:     meta.warehouse,
			BranchName:        meta.branch,
			Quantity:          currentStock,
			LastMovementAt:    movementAt.Format(time.RFC3339),
			DaysWithoutMotion: days,
			Status:            status,
		})
	}

	sort.Slice(pendingRows, func(i, j int) bool {
		if pendingRows[i].StockGap == pendingRows[j].StockGap {
			return pendingRows[i].SoldLast30d > pendingRows[j].SoldLast30d
		}
		return pendingRows[i].StockGap > pendingRows[j].StockGap
	})

	sort.Slice(nonMovingRows, func(i, j int) bool {
		return nonMovingRows[i].DaysWithoutMotion > nonMovingRows[j].DaysWithoutMotion
	})
	if len(nonMovingRows) > 100 {
		nonMovingRows = nonMovingRows[:100]
	}

	result := &PremiumReportsOverview{
		Summary: PremiumReportSummary{
			MovementCount:          len(movements),
			PendingOutOfStockCount: len(pendingRows),
			NonMovingCount:         len(nonMovingRows),
		},
		MovementHistory:   movements,
		PendingOutOfStock: pendingRows,
		NonMoving:         nonMovingRows,
	}

	return result, nil
}
