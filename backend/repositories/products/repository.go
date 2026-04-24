package productsrepo

import (
	"sunshine/database"
	productsentities "sunshine/entities/products"
)

type ProductRepository struct{}

func NewProductRepository() *ProductRepository {
	return &ProductRepository{}
}

func (r *ProductRepository) GetAllCategories() ([]productsentities.ProductCategory, error) {
	var items []productsentities.ProductCategory
	err := database.PG.Find(&items).Error
	return items, err
}

func (r *ProductRepository) GetCategoryByID(id int) (*productsentities.ProductCategory, error) {
	var item productsentities.ProductCategory
	err := database.PG.First(&item, id).Error
	return &item, err
}

func (r *ProductRepository) CreateCategory(item *productsentities.ProductCategory) error {
	return database.PG.Create(item).Error
}

func (r *ProductRepository) UpdateCategory(item *productsentities.ProductCategory) error {
	return database.PG.Save(item).Error
}

func (r *ProductRepository) DeleteCategory(id int) error {
	return database.PG.Delete(&productsentities.ProductCategory{}, id).Error
}

// ========== ProductBrand Repository Methods ==========

func (r *ProductRepository) GetAllBrands() ([]productsentities.ProductBrand, error) {
	var items []productsentities.ProductBrand
	err := database.PG.Preload("Category").Find(&items).Error
	return items, err
}

func (r *ProductRepository) GetBrandByID(id int) (*productsentities.ProductBrand, error) {
	var item productsentities.ProductBrand
	err := database.PG.Preload("Category").First(&item, id).Error
	return &item, err
}

func (r *ProductRepository) CreateBrand(item *productsentities.ProductBrand) error {
	return database.PG.Create(item).Error
}

func (r *ProductRepository) UpdateBrand(item *productsentities.ProductBrand) error {
	return database.PG.Save(item).Error
}

func (r *ProductRepository) DeleteBrand(id int) error {
	return database.PG.Delete(&productsentities.ProductBrand{}, id).Error
}

// ========== ProductGroup Repository Methods ==========

func (r *ProductRepository) GetAllGroups() ([]productsentities.ProductGroup, error) {
	var items []productsentities.ProductGroup
	err := database.PG.Preload("Category").Find(&items).Error
	return items, err
}

func (r *ProductRepository) GetGroupByID(id int) (*productsentities.ProductGroup, error) {
	var item productsentities.ProductGroup
	err := database.PG.Preload("Category").First(&item, id).Error
	return &item, err
}

func (r *ProductRepository) CreateGroup(item *productsentities.ProductGroup) error {
	return database.PG.Create(item).Error
}

func (r *ProductRepository) UpdateGroup(item *productsentities.ProductGroup) error {
	return database.PG.Save(item).Error
}

func (r *ProductRepository) DeleteGroup(id int) error {
	return database.PG.Delete(&productsentities.ProductGroup{}, id).Error
}

// ========== ProductModel Repository Methods ==========

func (r *ProductRepository) GetAllModels() ([]productsentities.ProductModel, error) {
	var items []productsentities.ProductModel
	err := database.PG.Preload("Brand").Find(&items).Error
	return items, err
}

func (r *ProductRepository) GetModelByID(id int) (*productsentities.ProductModel, error) {
	var item productsentities.ProductModel
	err := database.PG.Preload("Brand").First(&item, id).Error
	return &item, err
}

func (r *ProductRepository) CreateModel(item *productsentities.ProductModel) error {
	return database.PG.Create(item).Error
}

func (r *ProductRepository) UpdateModel(item *productsentities.ProductModel) error {
	return database.PG.Save(item).Error
}

func (r *ProductRepository) DeleteModel(id int) error {
	return database.PG.Delete(&productsentities.ProductModel{}, id).Error
}

// ========== ProductColor Repository Methods ==========

func (r *ProductRepository) GetAllColors() ([]productsentities.ProductColor, error) {
	var items []productsentities.ProductColor
	err := database.PG.Find(&items).Error
	return items, err
}

func (r *ProductRepository) GetColorByID(id int) (*productsentities.ProductColor, error) {
	var item productsentities.ProductColor
	err := database.PG.First(&item, id).Error
	return &item, err
}

func (r *ProductRepository) CreateColor(item *productsentities.ProductColor) error {
	return database.PG.Create(item).Error
}

func (r *ProductRepository) UpdateColor(item *productsentities.ProductColor) error {
	return database.PG.Save(item).Error
}

func (r *ProductRepository) DeleteColor(id int) error {
	return database.PG.Delete(&productsentities.ProductColor{}, id).Error
}
