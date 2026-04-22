package database

import (
	"log"

	accountentities "sunshine/entities/accounts"
	insuranceentities "sunshine/entities/insurance"
	motorcyclesentities "sunshine/entities/motorcycles"
	premiumsentities "sunshine/entities/premiums"
	productentities "sunshine/entities/product"
	sellentities "sunshine/entities/sell"
	stockentities "sunshine/entities/stock"
	Branches "sunshine/entities/branches"
	Departments "sunshine/entities/departments"
	Companys "sunshine/entities/companys"
	
)

// AutoMigrateMenuSystem migrate menu และ permissions tables
func AutoMigrateMenuSystem() error {
	log.Println("  กำลังสร้างตาราง Menu System...")
	if err := DB.AutoMigrate(
		&accountentities.Menu{},
		&accountentities.UserMenu{},
	); err != nil {
		return err
	}
	log.Println("  ✓ สร้างตาราง Menu System สำเร็จ")
	return nil
}

// AutoMigrateMotorcycles migrate motorcycles และ master data tables
func AutoMigrateMotorcycles() error {
	log.Println("  กำลังสร้างตาราง Motorcycles...")
	if err := DB.AutoMigrate(
		&motorcyclesentities.Motorcycles{},
		&motorcyclesentities.MotorcyclesBrand{},
		&motorcyclesentities.MotorcyclesModel{},
		&motorcyclesentities.MotorcyclesTypes{},
		&motorcyclesentities.MotorcyclesColer{},
		&motorcyclesentities.MotorcyclesGrade{},
	); err != nil {
		return err
	}
	log.Println("  ✓ สร้างตาราง Motorcycles สำเร็จ")
	return nil
}

// AutoMigrateInsurance migrate insurance tables
func AutoMigrateInsurance() error {
	log.Println("  กำลังสร้างตาราง Insurance...")
	if err := DB.AutoMigrate(
		&insuranceentities.Insurances{},
		&insuranceentities.InsuranceCompanys{},
		&insuranceentities.InsuranceTypes{},
	); err != nil {
		return err
	}
	log.Println("  ✓ สร้างตาราง Insurance สำเร็จ")
	return nil
}

// AutoMigrateStock migrate stock management tables
func AutoMigrateStock() error {
	log.Println("  กำลังสร้างตาราง Stock...")

	// สร้างทีละ table เพื่อควบคุมลำดับและ dependencies
	if err := DB.AutoMigrate(&stockentities.Branch{}); err != nil {
		return err
	}

	if err := DB.AutoMigrate(&stockentities.Warehouse{}); err != nil {
		return err
	}

	if err := DB.AutoMigrate(&stockentities.StockItem{}); err != nil {
		return err
	}

	log.Println("  ✓ สร้างตาราง Stock สำเร็จ")
	return nil
}

// AutoMigrateOtherModules migrate premiums, products, และ sell tables
func AutoMigrateOtherModules() error {
	log.Println("  กำลังสร้างตาราง Other Modules...")
	if err := DB.AutoMigrate(
		&premiumsentities.Premiums{},
		&productentities.ProductsType{},
		&sellentities.Sell{},
	); err != nil {
		return err
	}
	log.Println("  ✓ สร้างตาราง Other Modules สำเร็จ")
	return nil
}

// AutoMigrate รัน GORM AutoMigrate สำหรับ entities ทั้งหมด
// แยกตาม module เพื่อความชัดเจนและง่ายต่อการจัดการ
func AutoMigrate() error {
	if DB == nil {
		return nil
	}

	log.Println("กำลังรัน GORM AutoMigrate...")

	// เรียก migration functions แยกตาม module
	if err := AutoMigrateMenuSystem(); err != nil {
		log.Printf("❌ ไม่สามารถสร้างตาราง Menu System: %v", err)
		return err
	}

	if err := AutoMigrateMotorcycles(); err != nil {
		log.Printf("❌ ไม่สามารถสร้างตาราง Motorcycles: %v", err)
		return err
	}

	if err := AutoMigrateInsurance(); err != nil {
		log.Printf("❌ ไม่สามารถสร้างตาราง Insurance: %v", err)
		return err
	}

	if err := AutoMigrateStock(); err != nil {
		log.Printf("❌ ไม่สามารถสร้างตาราง Stock: %v", err)
		return err
	}

	if err := AutoMigrateOtherModules(); err != nil {
		log.Printf("❌ ไม่สามารถสร้างตาราง Other Modules: %v", err)
		return err
	}

	log.Println("✅ AutoMigrate เสร็จสมบูรณ์")
	return nil
}
