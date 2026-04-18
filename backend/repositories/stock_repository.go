package repositories

import (
	"sunshine/database"
	stockentities "sunshine/entities/stock"
)

type StockRepository struct{}

func NewStockRepository() *StockRepository {
	return &StockRepository{}
}

func (r *StockRepository) GetAllBranches() ([]stockentities.Branch, error) {
	var items []stockentities.Branch
	err := database.PG.Order("BranchID ASC").Find(&items).Error
	return items, err
}

func (r *StockRepository) GetBranchByID(id int) (*stockentities.Branch, error) {
	var item stockentities.Branch
	err := database.PG.First(&item, "BranchID = ?", id).Error
	return &item, err
}

func (r *StockRepository) CreateBranch(item *stockentities.Branch) error {
	return database.PG.Create(item).Error
}

func (r *StockRepository) UpdateBranch(item *stockentities.Branch) error {
	return database.PG.Save(item).Error
}

func (r *StockRepository) DeleteBranch(id int) error {
	return database.PG.Delete(&stockentities.Branch{}, "BranchID = ?", id).Error
}

func (r *StockRepository) GetAllWarehouses() ([]stockentities.Warehouse, error) {
	var items []stockentities.Warehouse
	err := database.PG.Preload("Branch").Order("WarehouseID ASC").Find(&items).Error
	return items, err
}

func (r *StockRepository) GetWarehouseByID(id int) (*stockentities.Warehouse, error) {
	var item stockentities.Warehouse
	err := database.PG.Preload("Branch").First(&item, "WarehouseID = ?", id).Error
	return &item, err
}

func (r *StockRepository) CreateWarehouse(item *stockentities.Warehouse) error {
	return database.PG.Create(item).Error
}

func (r *StockRepository) UpdateWarehouse(item *stockentities.Warehouse) error {
	return database.PG.Save(item).Error
}

func (r *StockRepository) DeleteWarehouse(id int) error {
	return database.PG.Delete(&stockentities.Warehouse{}, "WarehouseID = ?", id).Error
}

func (r *StockRepository) GetAllStockItems() ([]stockentities.StockItem, error) {
	var items []stockentities.StockItem
	err := database.PG.Preload("Warehouse").Preload("Warehouse.Branch").Order("StockID ASC").Find(&items).Error
	return items, err
}

func (r *StockRepository) GetStockItemByID(id int) (*stockentities.StockItem, error) {
	var item stockentities.StockItem
	err := database.PG.Preload("Warehouse").Preload("Warehouse.Branch").First(&item, "StockID = ?", id).Error
	return &item, err
}

func (r *StockRepository) CreateStockItem(item *stockentities.StockItem) error {
	return database.PG.Create(item).Error
}

func (r *StockRepository) UpdateStockItem(item *stockentities.StockItem) error {
	return database.PG.Save(item).Error
}

func (r *StockRepository) DeleteStockItem(id int) error {
	return database.PG.Delete(&stockentities.StockItem{}, "StockID = ?", id).Error
}
