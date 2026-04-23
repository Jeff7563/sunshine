package database

import (
	"log"

	accountentities "sunshine/entities/accounts"
	branchesentities "sunshine/entities/branches"
	companysentities "sunshine/entities/companys"
	departmentsentities "sunshine/entities/departments"
	insuranceentities "sunshine/entities/insurance"
	motorcyclesentities "sunshine/entities/motorcycles"
	premiumsentities "sunshine/entities/premiums"
	productentities "sunshine/entities/product"
	sellentities "sunshine/entities/sell"
	stockentities "sunshine/entities/stock"
)

// AutoMigrate รัน GORM AutoMigrate สำหรับ entities ทั้งหมด
func AutoMigrate() error {
	if DB == nil {
		return nil
	}

	log.Println("กำลังรัน GORM AutoMigrate...")

	if err := DB.AutoMigrate(
		// Menu System
		&accountentities.Menu{},
		&accountentities.UserMenu{},
		&accountentities.Role{},
		&accountentities.Account{},

		// Motorcycles
		&motorcyclesentities.Motorcycles{},
		&motorcyclesentities.MotorcyclesBrand{},
		&motorcyclesentities.MotorcyclesModel{},
		&motorcyclesentities.MotorcyclesTypes{},
		&motorcyclesentities.MotorcyclesColer{},
		&motorcyclesentities.MotorcyclesGrade{},

		// Insurance
		&insuranceentities.Insurances{},
		&insuranceentities.InsuranceCompanys{},
		&insuranceentities.InsuranceTypes{},

		// Stock
		&stockentities.Branch{},
		&stockentities.Warehouse{},
		&stockentities.StockItem{},

		// Company Management
		&companysentities.Companys{},
		&branchesentities.Branches{},
		&branchesentities.Branches_types{},
		&departmentsentities.Departments{},

		// Other Modules
		&premiumsentities.Premiums{},
		&productentities.ProductsType{},
		&sellentities.Sell{},
	); err != nil {
		log.Printf("❌ ไม่สามารถสร้างตาราง: %v", err)
		return err
	}

	log.Println("✅ AutoMigrate เสร็จสมบูรณ์")
	return nil
}
