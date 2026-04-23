package checklib

import (
	"fmt"
	"reflect"

	"sunshine/database"
	"sunshine/database/schema"
)

// ListAllEntities แสดงรายการ entities ทั้งหมดที่มีใน migrateGORM.go
func ListAllEntities() {
	entities := schema.AllEntities()

	fmt.Println("\n📋 รายการ Entities ทั้งหมดที่มีใน Migration:")
	fmt.Println("==========================================")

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

	entities := schema.HealthCheckEntities()

	for _, e := range entities {
		if database.DB.Migrator().HasTable(e.Entity) {
			fmt.Printf("✓ %s - มีตารางอยู่แล้ว\n", e.Name)
		} else {
			fmt.Printf("✗ %s - ยังไม่มีตาราง (จะถูกสร้าง)\n", e.Name)
		}
	}

	return nil
}
