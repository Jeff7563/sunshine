package schema

import productsentities "sunshine/entities/products"

// ProductEntities ตาราง master และโครงสร้างสินค้าหลัก
func ProductEntities() []interface{} {
	return []interface{}{
		// Core masters
		&productsentities.ProductCategory{},
		&productsentities.ProductBrand{},
		&productsentities.ProductGroup{},
		&productsentities.ProductModel{},
		&productsentities.ProductSubModel{},
		&productsentities.ProductPattern{},

		// Additional masters referenced by price config
		&productsentities.VehicleCondition{},
		&productsentities.ProductsGrade{},
		&productsentities.ProductColor{},
		&productsentities.EngineSize{},

		// Transaction/config tables
		&productsentities.Product{},
		&productsentities.ProductStandardPrice{},
		&productsentities.ProductBranch{},
	}
}

func ProductHealthEntity() interface{} {
	return &productsentities.Product{}
}
