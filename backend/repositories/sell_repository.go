package repositories

import (
	"sunshine/database"
	sellentities "sunshine/entities/sell"
)

type SellRepository struct{}

func NewSellRepository() *SellRepository {
	return &SellRepository{}
}

func (r *SellRepository) GetAllSales() ([]sellentities.Sell, error) {
	var items []sellentities.Sell
	err := database.PG.Find(&items).Error
	return items, err
}

func (r *SellRepository) GetSaleByID(id int) (*sellentities.Sell, error) {
	var item sellentities.Sell
	err := database.PG.First(&item, id).Error
	return &item, err
}

func (r *SellRepository) CreateSale(item *sellentities.Sell) error {
	return database.PG.Create(item).Error
}

func (r *SellRepository) UpdateSale(item *sellentities.Sell) error {
	return database.PG.Save(item).Error
}

func (r *SellRepository) DeleteSale(id int) error {
	return database.PG.Delete(&sellentities.Sell{}, id).Error
}
