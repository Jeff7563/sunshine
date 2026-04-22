package checklib

import (
	"fmt"
	"reflect"

	"sunshine/database"

	accountentities "sunshine/entities/accounts"
	insuranceentities "sunshine/entities/insurance"
	motorcyclesentities "sunshine/entities/motorcycles"
	premiumsentities "sunshine/entities/premiums"
	productentities "sunshine/entities/product"
	sellentities "sunshine/entities/sell"
	stockentities "sunshine/entities/stock"
)

// ListAllEntities แสดงรายการ entities ทั้งหมดที่มีใน migrateGORM.go
func ListAllEntities() {
	entities := []interface{}{
		// Menu System
		&accountentities.Menu{},
		&accountentities.UserMenu{},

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

		// Other Modules
		&premiumsentities.Premiums{},
		&productentities.ProductsType{},
		&sellentities.Sell{},
	}

	fmt.Println("\n📋 รายการ Entities ทั้งหมดที่มีใน Migration:")
	fmt.Println("=" + "=")

	for i, entity := range entities {
		t := reflect.TypeOf(entity).Elem()
		tableName := getTableName(entity)
		fmt.Printf("%2d. %-40s → Table: %s\n", i+1, t.Name(), tableName)
	}

	fmt.Printf("\n✅ ทั้งหมด: %d entities\n\n", len(entities))
}

// getTableName ดึงชื่อตารางจาก entity
func getTableName(entity interface{}) string {
	if tabler, ok := entity.(interface{ TableName() string }); ok {
		return tabler.TableName()
	}
	return "N/A"
}

// CheckMigrationStatus เช็คสถานะ migration
func CheckMigrationStatus() error {
	if database.DB == nil {
		return fmt.Errorf("database not connected")
	}

	fmt.Println("\n🔍 กำลังเช็คสถานะตาราง...")

	entities := []struct {
		name   string
		entity interface{}
	}{
		{"Menu", &accountentities.Menu{}},
		{"UserMenu", &accountentities.UserMenu{}},
		{"Motorcycles", &motorcyclesentities.Motorcycles{}},
		{"MotorcyclesBrand", &motorcyclesentities.MotorcyclesBrand{}},
		{"Insurance", &insuranceentities.Insurances{}},
		{"Stock Branch", &stockentities.Branch{}},
		{"Premiums", &premiumsentities.Premiums{}},
	}

	for _, e := range entities {
		if database.DB.Migrator().HasTable(e.entity) {
			fmt.Printf("✓ %s - มีตารางอยู่แล้ว\n", e.name)
		} else {
			fmt.Printf("✗ %s - ยังไม่มีตาราง (จะถูกสร้าง)\n", e.name)
		}
	}

	return nil
}
