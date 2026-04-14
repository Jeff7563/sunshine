package repositories

import (
	"sunshine/database"
	productentities "sunshine/entities/product"
)

type ProductRepository struct{}

func NewProductRepository() *ProductRepository {
	return &ProductRepository{}
}

func (r *ProductRepository) GetAllTypes() ([]productentities.ProductsType, error) {
	var items []productentities.ProductsType
	err := database.PG.Find(&items).Error
	return items, err
}

func (r *ProductRepository) GetTypeByID(id int) (*productentities.ProductsType, error) {
	var item productentities.ProductsType
	err := database.PG.First(&item, id).Error
	return &item, err
}

func (r *ProductRepository) CreateType(item *productentities.ProductsType) error {
	return database.PG.Create(item).Error
}

func (r *ProductRepository) UpdateType(item *productentities.ProductsType) error {
	return database.PG.Save(item).Error
}

func (r *ProductRepository) DeleteType(id int) error {
	return database.PG.Delete(&productentities.ProductsType{}, id).Error
}
