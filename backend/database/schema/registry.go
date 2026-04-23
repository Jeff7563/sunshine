package schema

// Module คือกลุ่มของ entities ตามโดเมนงาน
// เพื่อให้จัดการ migration/check ได้เป็นระบบ
// และรู้ได้ทันทีว่า table ไหนอยู่โมดูลไหน
type Module struct {
	Name     string
	Entities []interface{}
}

// NamedEntity ใช้สำหรับแสดงผลหรือเช็คสถานะแบบระบุชื่ออ่านง่าย
type NamedEntity struct {
	Name   string
	Entity interface{}
}

// Modules คืนกลุ่ม entity ทั้งหมดที่ใช้สร้าง schema
func Modules() []Module {
	return []Module{
		{Name: "accounts", Entities: AccountEntities()},
		{Name: "organization", Entities: OrganizationEntities()},
		{Name: "products", Entities: ProductEntities()},
		{Name: "stock", Entities: StockEntities()},
		{Name: "spareparts", Entities: SparePartEntities()},
		{Name: "others", Entities: OtherEntities()},
	}
}

// AllEntities flatten entities ทุกโมดูลสำหรับ AutoMigrate
func AllEntities() []interface{} {
	all := make([]interface{}, 0, 64)
	for _, m := range Modules() {
		all = append(all, m.Entities...)
	}
	return all
}

// HealthCheckEntities กลุ่มตัวแทนสำหรับเช็คสถานะ migration แบบเร็ว
func HealthCheckEntities() []NamedEntity {
	return []NamedEntity{
		{Name: "Account", Entity: AccountHealthEntity()},
		{Name: "Product (Main)", Entity: ProductHealthEntity()},
		{Name: "Stock Item", Entity: StockHealthEntity()},
		{Name: "SP Purchase", Entity: SparePartPurchaseHealthEntity()},
		{Name: "SP Picking", Entity: SparePartPickingHealthEntity()},
	}
}
