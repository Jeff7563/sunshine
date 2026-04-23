package schema

import sparepartsentities "sunshine/entities/spareparts"

// SparePartEntities ตารางเอกสารอะไหล่ทั้งหมด
func SparePartEntities() []interface{} {
	return []interface{}{
		&sparepartsentities.PurchaseSP{},
		&sparepartsentities.PurchaseSPItem{},
		&sparepartsentities.ReturnSP{},
		&sparepartsentities.ReturnSPItem{},
		&sparepartsentities.TransferBranchSP{},
		&sparepartsentities.TransferBranchSPItem{},
		&sparepartsentities.TransferReceiveSP{},
		&sparepartsentities.TransferReceiveSPItem{},
		&sparepartsentities.CustomerReturnSP{},
		&sparepartsentities.CustomerReturnSPItem{},
		&sparepartsentities.InventoryAdjustSP{},
		&sparepartsentities.InventoryAdjustSPItem{},
		&sparepartsentities.PickingSP{},
		&sparepartsentities.PickingSPItem{},
	}
}

func SparePartPurchaseHealthEntity() interface{} {
	return &sparepartsentities.PurchaseSP{}
}

func SparePartPickingHealthEntity() interface{} {
	return &sparepartsentities.PickingSP{}
}
