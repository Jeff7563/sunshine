package repositories

import (
	"sunshine/database"
	premiumsentities "sunshine/entities/premiums"
)

type PremiumRepository struct{}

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
