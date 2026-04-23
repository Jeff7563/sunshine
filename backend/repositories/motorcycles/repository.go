package motorcyclesrepo

import (
	"sunshine/database"
	motorcyclesentities "sunshine/entities/motorcycles"
)

// MotorcyclesRepository จัดการข้อมูลมอเตอร์ไซค์ในระบบ
type MotorcyclesRepository struct{}

func NewMotorcyclesRepository() *MotorcyclesRepository {
	return &MotorcyclesRepository{}
}

// ========== Motorcycles (Main) ==========
func (r *MotorcyclesRepository) GetAllMotorcycles() ([]motorcyclesentities.Motorcycles, error) {
	var motorcycles []motorcyclesentities.Motorcycles
	err := database.PG.Find(&motorcycles).Error
	return motorcycles, err
}

func (r *MotorcyclesRepository) GetMotorcycleByID(id int) (*motorcyclesentities.Motorcycles, error) {
	var motorcycle motorcyclesentities.Motorcycles
	err := database.PG.First(&motorcycle, id).Error
	return &motorcycle, err
}

func (r *MotorcyclesRepository) CreateMotorcycle(motorcycle *motorcyclesentities.Motorcycles) error {
	return database.PG.Create(motorcycle).Error
}

func (r *MotorcyclesRepository) UpdateMotorcycle(motorcycle *motorcyclesentities.Motorcycles) error {
	return database.PG.Save(motorcycle).Error
}

func (r *MotorcyclesRepository) DeleteMotorcycle(id int) error {
	return database.PG.Delete(&motorcyclesentities.Motorcycles{}, id).Error
}

// ========== Brands ==========
func (r *MotorcyclesRepository) GetMotorcyclesBrands() ([]motorcyclesentities.MotorcyclesBrand, error) {
	var brands []motorcyclesentities.MotorcyclesBrand
	err := database.PG.Find(&brands).Error
	return brands, err
}

func (r *MotorcyclesRepository) CreateBrand(brand *motorcyclesentities.MotorcyclesBrand) error {
	return database.PG.Create(brand).Error
}

func (r *MotorcyclesRepository) UpdateBrand(brand *motorcyclesentities.MotorcyclesBrand) error {
	return database.PG.Save(brand).Error
}

func (r *MotorcyclesRepository) DeleteBrand(id int) error {
	return database.PG.Delete(&motorcyclesentities.MotorcyclesBrand{}, id).Error
}

// ========== Types ==========
func (r *MotorcyclesRepository) GetMotorcyclesTypes() ([]motorcyclesentities.MotorcyclesTypes, error) {
	var types []motorcyclesentities.MotorcyclesTypes
	err := database.PG.Find(&types).Error
	return types, err
}

func (r *MotorcyclesRepository) CreateType(motorcycleType *motorcyclesentities.MotorcyclesTypes) error {
	return database.PG.Create(motorcycleType).Error
}

func (r *MotorcyclesRepository) UpdateType(motorcycleType *motorcyclesentities.MotorcyclesTypes) error {
	return database.PG.Save(motorcycleType).Error
}

func (r *MotorcyclesRepository) DeleteType(id int) error {
	return database.PG.Delete(&motorcyclesentities.MotorcyclesTypes{}, id).Error
}

// ========== Grades ==========
func (r *MotorcyclesRepository) GetMotorcyclesGrades() ([]motorcyclesentities.MotorcyclesGrade, error) {
	var grades []motorcyclesentities.MotorcyclesGrade
	err := database.PG.Find(&grades).Error
	return grades, err
}

func (r *MotorcyclesRepository) CreateGrade(grade *motorcyclesentities.MotorcyclesGrade) error {
	return database.PG.Create(grade).Error
}

func (r *MotorcyclesRepository) UpdateGrade(grade *motorcyclesentities.MotorcyclesGrade) error {
	return database.PG.Save(grade).Error
}

func (r *MotorcyclesRepository) DeleteGrade(id int) error {
	return database.PG.Delete(&motorcyclesentities.MotorcyclesGrade{}, id).Error
}

// ========== Colers ==========
func (r *MotorcyclesRepository) GetMotorcyclesColers() ([]motorcyclesentities.MotorcyclesColer, error) {
	var colers []motorcyclesentities.MotorcyclesColer
	err := database.PG.Find(&colers).Error
	return colers, err
}

func (r *MotorcyclesRepository) CreateColer(coler *motorcyclesentities.MotorcyclesColer) error {
	return database.PG.Create(coler).Error
}

func (r *MotorcyclesRepository) UpdateColer(coler *motorcyclesentities.MotorcyclesColer) error {
	return database.PG.Save(coler).Error
}

func (r *MotorcyclesRepository) DeleteColer(id int) error {
	return database.PG.Delete(&motorcyclesentities.MotorcyclesColer{}, id).Error
}

// ========== Models ==========
func (r *MotorcyclesRepository) GetMotorcyclesModels() ([]motorcyclesentities.MotorcyclesModel, error) {
	var models []motorcyclesentities.MotorcyclesModel
	err := database.PG.Find(&models).Error
	return models, err
}

func (r *MotorcyclesRepository) CreateModel(model *motorcyclesentities.MotorcyclesModel) error {
	return database.PG.Create(model).Error
}

func (r *MotorcyclesRepository) UpdateModel(model *motorcyclesentities.MotorcyclesModel) error {
	return database.PG.Save(model).Error
}

func (r *MotorcyclesRepository) DeleteModel(id int) error {
	return database.PG.Delete(&motorcyclesentities.MotorcyclesModel{}, id).Error
}
