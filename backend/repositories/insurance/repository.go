package insurancerepo

import (
	"sunshine/database"
	insuranceentities "sunshine/entities/insurance"
)

type InsuranceRepository struct{}

func NewInsuranceRepository() *InsuranceRepository {
	return &InsuranceRepository{}
}

func (r *InsuranceRepository) GetAllInsurances() ([]insuranceentities.Insurances, error) {
	var items []insuranceentities.Insurances
	err := database.PG.Find(&items).Error
	return items, err
}

func (r *InsuranceRepository) GetInsuranceByID(id int) (*insuranceentities.Insurances, error) {
	var item insuranceentities.Insurances
	err := database.PG.First(&item, id).Error
	return &item, err
}

func (r *InsuranceRepository) CreateInsurance(item *insuranceentities.Insurances) error {
	return database.PG.Create(item).Error
}

func (r *InsuranceRepository) UpdateInsurance(item *insuranceentities.Insurances) error {
	return database.PG.Save(item).Error
}

func (r *InsuranceRepository) DeleteInsurance(id int) error {
	return database.PG.Delete(&insuranceentities.Insurances{}, id).Error
}

func (r *InsuranceRepository) GetAllCompanies() ([]insuranceentities.InsuranceCompanys, error) {
	var items []insuranceentities.InsuranceCompanys
	err := database.PG.Find(&items).Error
	return items, err
}

func (r *InsuranceRepository) GetCompanyByID(id int) (*insuranceentities.InsuranceCompanys, error) {
	var item insuranceentities.InsuranceCompanys
	err := database.PG.First(&item, id).Error
	return &item, err
}

func (r *InsuranceRepository) CreateCompany(item *insuranceentities.InsuranceCompanys) error {
	return database.PG.Create(item).Error
}

func (r *InsuranceRepository) UpdateCompany(item *insuranceentities.InsuranceCompanys) error {
	return database.PG.Save(item).Error
}

func (r *InsuranceRepository) DeleteCompany(id int) error {
	return database.PG.Delete(&insuranceentities.InsuranceCompanys{}, id).Error
}

func (r *InsuranceRepository) GetAllTypes() ([]insuranceentities.InsuranceTypes, error) {
	var items []insuranceentities.InsuranceTypes
	err := database.PG.Find(&items).Error
	return items, err
}

func (r *InsuranceRepository) GetTypeByID(id int) (*insuranceentities.InsuranceTypes, error) {
	var item insuranceentities.InsuranceTypes
	err := database.PG.First(&item, id).Error
	return &item, err
}

func (r *InsuranceRepository) CreateType(item *insuranceentities.InsuranceTypes) error {
	return database.PG.Create(item).Error
}

func (r *InsuranceRepository) UpdateType(item *insuranceentities.InsuranceTypes) error {
	return database.PG.Save(item).Error
}

func (r *InsuranceRepository) DeleteType(id int) error {
	return database.PG.Delete(&insuranceentities.InsuranceTypes{}, id).Error
}
