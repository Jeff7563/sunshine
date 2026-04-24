package stockdto

// ========== Branch DTOs ==========

// CreateBranchRequest DTO สำหรับสร้างสาขา
type CreateBranchRequest struct {
	BranchCode string `json:"branch_code" binding:"required,max=100"`
	BranchName string `json:"branch_name" binding:"required,min=2,max=255"`
	Address    string `json:"address" binding:"max=500"`
	IsActive   *bool  `json:"is_active"`
}

// UpdateBranchRequest DTO สำหรับอัพเดทสาขา
type UpdateBranchRequest struct {
	BranchCode string `json:"branch_code" binding:"omitempty,max=100"`
	BranchName string `json:"branch_name" binding:"omitempty,min=2,max=255"`
	Address    string `json:"address" binding:"max=500"`
	IsActive   *bool  `json:"is_active"`
}

// ========== Warehouse DTOs ==========

// CreateWarehouseRequest DTO สำหรับสร้างคลังสินค้า
type CreateWarehouseRequest struct {
	WarehouseName string `json:"warehouse_name" binding:"required,min=2,max=255"`
	BranchID      int    `json:"branch_id" binding:"required"` // FK -> br_branches.BranchID
	IsActive      *bool  `json:"is_active"`
}

// UpdateWarehouseRequest DTO สำหรับอัพเดทคลังสินค้า
type UpdateWarehouseRequest struct {
	WarehouseName string `json:"warehouse_name" binding:"omitempty,min=2,max=255"`
	BranchID      int    `json:"branch_id" binding:"omitempty"`
	IsActive      *bool  `json:"is_active"`
}

// ========== StockItem DTOs ==========

// CreateStockItemRequest DTO สำหรับสร้างรายการสินค้าคงคลัง
type CreateStockItemRequest struct {
	WarehouseID   int     `json:"warehouse_id" binding:"required"`       // FK -> st_warehouse.warehousepart_id
	ProductID     string  `json:"product_id" binding:"required,max=100"` // FK -> pd_products.product_id
	ItemCode      string  `json:"item_code" binding:"max=100"`
	Quantity      float64 `json:"quantity" binding:"min=0"`
	EngineNo      string  `json:"engine_no" binding:"max=100"`      // สำหรับรถ
	ChassisNumber string  `json:"chassis_number" binding:"max=100"` // สำหรับรถ
	StockStatus   string  `json:"stock_status" binding:"max=50"`
	PurchasePrice float64 `json:"purchase_price" binding:"min=0"`
	SellingPrice  float64 `json:"selling_price" binding:"min=0"`
	IsActive      *bool   `json:"is_active"`
}

// UpdateStockItemRequest DTO สำหรับอัพเดทรายการสินค้าคงคลัง
type UpdateStockItemRequest struct {
	WarehouseID   int     `json:"warehouse_id" binding:"omitempty"`
	ProductID     string  `json:"product_id" binding:"omitempty,max=100"`
	ItemCode      string  `json:"item_code" binding:"max=100"`
	Quantity      float64 `json:"quantity" binding:"min=0"`
	EngineNo      string  `json:"engine_no" binding:"max=100"`
	ChassisNumber string  `json:"chassis_number" binding:"max=100"`
	StockStatus   string  `json:"stock_status" binding:"max=50"`
	PurchasePrice float64 `json:"purchase_price" binding:"min=0"`
	SellingPrice  float64 `json:"selling_price" binding:"min=0"`
	IsActive      *bool   `json:"is_active"`
}
