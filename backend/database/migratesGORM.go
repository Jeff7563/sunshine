package database

import (
	"fmt"
	"log"
	"reflect"
	accountentities "sunshine/entities/accounts"
	branchesentities "sunshine/entities/branches"
	companysentities "sunshine/entities/companys"
	departmentsentities "sunshine/entities/departments"
	insuranceentities "sunshine/entities/insurance"
	premiumsentities "sunshine/entities/premiums"
	productsentities "sunshine/entities/products"
	sellentities "sunshine/entities/sell"
	sparepartsentities "sunshine/entities/spareparts"
	stockentities "sunshine/entities/stock"
)

// Module คือกลุ่มของ entities ตามโดเมนงาน
type Module struct {
	Name     string
	Entities []interface{}
}

// NamedEntity ใช้สำหรับแสดงผลหรือเช็คสถานะแบบระบุชื่ออ่านง่าย
type NamedEntity struct {
	Name   string
	Entity interface{}
}

// AutoMigrate รัน GORM AutoMigrate สำหรับ entities ทั้งหมด
func AutoMigrate() error {
	if DB == nil {
		return nil
	}

	log.Println("กำลังรัน GORM AutoMigrate...")

	for _, module := range MigrationModules() {
		log.Printf("▶️ AutoMigrate module: %s", module.Name)

		for _, entity := range module.Entities {
			tableName := tableNameOf(entity)
			if err := DB.AutoMigrate(entity); err != nil {
				log.Printf("❌ AutoMigrate ล้มเหลวที่ module=%s table=%s: %v", module.Name, tableName, err)
				return fmt.Errorf("automigrate failed at module=%s table=%s: %w", module.Name, tableName, err)
			}
		}
	}

	log.Println("✅ AutoMigrate เสร็จสมบูรณ์")
	return nil
}

// MigrationModules คืนกลุ่ม entity ทั้งหมดที่ใช้สร้าง schema
func MigrationModules() []Module {
	return []Module{
		{Name: "organization", Entities: OrganizationEntities()},
		{Name: "accounts", Entities: AccountEntities()},
		{Name: "products", Entities: ProductEntities()},
		{Name: "stock", Entities: StockEntities()},
		{Name: "spareparts", Entities: SparePartEntities()},
		{Name: "others", Entities: OtherEntities()},
	}
}

// AllMigrationEntities flatten entities ทุกโมดูลสำหรับ AutoMigrate และ tests
func AllMigrationEntities() []interface{} {
	all := make([]interface{}, 0, 64)
	for _, module := range MigrationModules() {
		all = append(all, module.Entities...)
	}
	return all
}

// MigrationHealthCheckEntities กลุ่มตัวแทนสำหรับเช็คสถานะ migration แบบเร็ว
func MigrationHealthCheckEntities() []NamedEntity {
	return []NamedEntity{
		{Name: "Account", Entity: AccountHealthEntity()},
		{Name: "Product (Main)", Entity: ProductHealthEntity()},
		{Name: "Stock Item", Entity: StockHealthEntity()},
		{Name: "SP Purchase", Entity: SparePartPurchaseHealthEntity()},
		{Name: "SP Picking", Entity: SparePartPickingHealthEntity()},
	}
}

// OrganizationEntities ตารางองค์กร/สาขา/แผนก
func OrganizationEntities() []interface{} {
	return []interface{}{
		&branchesentities.Branches_types{},
		&companysentities.Companys{},
		&branchesentities.Branches{},
		&departmentsentities.Departments{},
	}
}

// AccountEntities ตารางด้านผู้ใช้/สิทธิ์
func AccountEntities() []interface{} {
	return []interface{}{
		&accountentities.Role{},
		&accountentities.Menu{},
		&accountentities.PGAccount{},
		&accountentities.UserMenu{},
	}
}

func AccountHealthEntity() interface{} {
	return &accountentities.PGAccount{}
}

// ProductEntities ตาราง master และโครงสร้างสินค้าหลัก
func ProductEntities() []interface{} {
	return []interface{}{
		&productsentities.ProductCategory{},
		&productsentities.ProductBrand{},
		&productsentities.ProductGroup{},
		&productsentities.ProductModel{},
		&productsentities.ProductSubModel{},
		&productsentities.ProductPattern{},
		&productsentities.VehicleCondition{},
		&productsentities.ProductsGrade{},
		&productsentities.ProductColor{},
		&productsentities.EngineSize{},
		&productsentities.Product{},
		&productsentities.ProductStandardPrice{},
		&productsentities.ProductBranch{},
	}
}

func ProductHealthEntity() interface{} {
	return &productsentities.Product{}
}

// StockEntities ตารางคลัง, inbound, repair, transfer
func StockEntities() []interface{} {
	return []interface{}{
		&stockentities.Warehouse{},
		stockentities.StockStatusModel(),
		&stockentities.StockItem{},
		&stockentities.StockInbound{},
		&stockentities.StockInboundItem{},
		&stockentities.ProductCosting{},
		&stockentities.RepairJob{},
		&stockentities.RepairItem{},
		&stockentities.TransferBranch{},
		&stockentities.TransferBranchItem{},
		&stockentities.TransferWarehouse{},
		&stockentities.TransferWarehouseItem{},
		&stockentities.TransferReceiving{},
		&stockentities.TransferReceivingItem{},
	}
}

func StockHealthEntity() interface{} {
	return &stockentities.StockItem{}
}

// SparePartEntities ตารางเอกสารอะไหล่ทั้งหมด
func SparePartEntities() []interface{} {
	return []interface{}{
		&sparepartsentities.PurchaseSP{},
		sparepartsentities.PurchaseSPItemModel(),
		&sparepartsentities.ReturnSP{},
		sparepartsentities.ReturnSPItemModel(),
		&sparepartsentities.TransferBranchSP{},
		sparepartsentities.TransferBranchSPItemModel(),
		&sparepartsentities.TransferReceiveSP{},
		sparepartsentities.TransferReceiveSPItemModel(),
		&sparepartsentities.CustomerReturnSP{},
		sparepartsentities.CustomerReturnSPItemModel(),
		&sparepartsentities.InventoryAdjustSP{},
		sparepartsentities.InventoryAdjustSPItemModel(),
		&sparepartsentities.PickingSP{},
		sparepartsentities.PickingSPItemModel(),
	}
}

func SparePartPurchaseHealthEntity() interface{} {
	return &sparepartsentities.PurchaseSP{}
}

func SparePartPickingHealthEntity() interface{} {
	return &sparepartsentities.PickingSP{}
}

// OtherEntities โมดูลเสริมที่ไม่อยู่กลุ่ม stock/products หลัก
func OtherEntities() []interface{} {
	return []interface{}{
		&insuranceentities.InsuranceCompanys{},
		&insuranceentities.InsuranceTypes{},
		&insuranceentities.Insurances{},
		&premiumsentities.Premiums{},
		&sellentities.Sell{},
	}
}

func tableNameOf(entity interface{}) string {
	if tabler, ok := entity.(interface{ TableName() string }); ok {
		return tabler.TableName()
	}

	t := reflect.TypeOf(entity)
	if t == nil {
		return "<nil>"
	}
	if t.Kind() == reflect.Ptr {
		t = t.Elem()
	}
	return t.Name()
}
