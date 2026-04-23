package schema

import (
	insuranceentities "sunshine/entities/insurance"
	premiumsentities "sunshine/entities/premiums"
	sellentities "sunshine/entities/sell"
)

// OtherEntities โมดูลเสริมที่ไม่อยู่กลุ่ม stock/products หลัก
func OtherEntities() []interface{} {
	return []interface{}{
		&insuranceentities.Insurances{},
		&insuranceentities.InsuranceCompanys{},
		&insuranceentities.InsuranceTypes{},
		&premiumsentities.Premiums{},
		&sellentities.Sell{},
	}
}
