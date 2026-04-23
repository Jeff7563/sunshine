package schema

import stockentities "sunshine/entities/stock"

// StockEntities ตารางคลัง, inbound, repair, transfer
func StockEntities() []interface{} {
	return []interface{}{
		&stockentities.Branch{},
		&stockentities.Warehouse{},
		&stockentities.StockStatus{},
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
