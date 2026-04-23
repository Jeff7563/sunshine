package schema

import productsentities "sunshine/entities/products"

// ProductEntities ตาราง master และโครงสร้างสินค้าหลัก
func ProductEntities() []interface{} {
	return []interface{}{
		&productsentities.ProductCategory{},
		&productsentities.VehicleCondition{},
		&productsentities.ProductsGrade{},
		&productsentities.ProductColor{},
		&productsentities.EngineSize{},
		&productsentities.ProductBrand{},
		&productsentities.ProductGroup{},
		&productsentities.ProductModel{},
		&productsentities.ProductSubModel{},
		&productsentities.ProductPattern{},
		&productsentities.Product{},
		&productsentities.ProductStandardPrice{},
		&productsentities.ProductBranch{},
	}
}

func ProductHealthEntity() interface{} {
	return &productsentities.Product{}
}
