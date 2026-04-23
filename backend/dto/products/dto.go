package productsdto

// DTO types สำหรับ products API
// เพิ่ม Request/Response types ที่ต้องการตรงนี้

// CreateProductCategoryRequest DTO สำหรับสร้าง category
type CreateProductCategoryRequest struct {
	CategoryName string `json:"category_name" binding:"required,min=2,max=255"`
	Remark       string `json:"remark" binding:"max=500"`
	IsActive     *bool  `json:"is_active"`
}

// UpdateProductCategoryRequest DTO สำหรับอัพเดท category
type UpdateProductCategoryRequest struct {
	CategoryName string `json:"category_name" binding:"omitempty,min=2,max=255"`
	Remark       string `json:"remark" binding:"max=500"`
	IsActive     *bool  `json:"is_active"`
}

// ProductCategoryResponse DTO สำหรับ response category
type ProductCategoryResponse struct {
	CategoryID   int    `json:"category_id"`
	CategoryName string `json:"category_name"`
	Remark       string `json:"remark"`
	IsActive     bool   `json:"is_active"`
	CreatedAt    string `json:"created_at"`
	UpdatedAt    string `json:"updated_at"`
}

// CreateProductRequest DTO สำหรับสร้างสินค้า
type CreateProductRequest struct {
	ProductID        string  `json:"product_id" binding:"required,max=100"`
	ProductNameTH    string  `json:"product_name_th" binding:"required,max=500"`
	ProductGroup     int     `json:"product_group" binding:"required"`
	BrandID          int     `json:"brand_id" binding:"required"`
	UnitTH           string  `json:"unit_th" binding:"max=100"`
	CompatibleModels string  `json:"compatible_models"`
	SubstituteID     string  `json:"substitute_id" binding:"max=100"`
	StandardCost     float64 `json:"standard_cost" binding:"min=0"`
	PriceLevel1      float64 `json:"price_level_1" binding:"min=0"`
	PriceLevel2      float64 `json:"price_level_2" binding:"min=0"`
	PriceLevel3      float64 `json:"price_level_3" binding:"min=0"`
	MinStock         float64 `json:"min_stock" binding:"min=0"`
	MaxStock         float64 `json:"max_stock" binding:"min=0"`
	IsConsumable     bool    `json:"is_consumable"`
	IsNetPrice       bool    `json:"is_net_price"`
	IsDiscontinued   bool    `json:"is_discontinued"`
	IsActive         *bool   `json:"is_active"`
}

// ========== ProductBrand DTOs ==========

// CreateProductBrandRequest DTO สำหรับสร้างยี่ห้อสินค้า
type CreateProductBrandRequest struct {
	CategoryID int    `json:"category_id" binding:"required"` // FK -> pd_product_categories.category_id
	BrandCode  string `json:"brand_code" binding:"required,max=50"`
	BrandName  string `json:"brand_name" binding:"required,min=2,max=255"`
	IsActive   *bool  `json:"is_active"`
}

// UpdateProductBrandRequest DTO สำหรับอัพเดทยี่ห้อสินค้า
type UpdateProductBrandRequest struct {
	CategoryID int    `json:"category_id" binding:"omitempty"`
	BrandCode  string `json:"brand_code" binding:"omitempty,max=50"`
	BrandName  string `json:"brand_name" binding:"omitempty,min=2,max=255"`
	IsActive   *bool  `json:"is_active"`
}

// ========== ProductGroup DTOs ==========

// CreateProductGroupRequest DTO สำหรับสร้างกลุ่มสินค้า
type CreateProductGroupRequest struct {
	GroupName        string  `json:"group_name" binding:"required,min=2,max=255"`
	AccountCode      string  `json:"account_code" binding:"max=100"`
	DiscountLimit    float64 `json:"discount_limit" binding:"min=0,max=100"`    // %
	PurchaseDiscount float64 `json:"purchase_discount" binding:"min=0,max=100"` // %
	CategoryID       int     `json:"category_id" binding:"required"`            // FK -> pd_product_categories.category_id
	IsActive         *bool   `json:"is_active"`
}

// UpdateProductGroupRequest DTO สำหรับอัพเดทกลุ่มสินค้า
type UpdateProductGroupRequest struct {
	GroupName        string  `json:"group_name" binding:"omitempty,min=2,max=255"`
	AccountCode      string  `json:"account_code" binding:"max=100"`
	DiscountLimit    float64 `json:"discount_limit" binding:"min=0,max=100"`
	PurchaseDiscount float64 `json:"purchase_discount" binding:"min=0,max=100"`
	CategoryID       int     `json:"category_id" binding:"omitempty"`
	IsActive         *bool   `json:"is_active"`
}

// ========== ProductModel DTOs ==========

// CreateProductModelRequest DTO สำหรับสร้างรุ่นสินค้า
type CreateProductModelRequest struct {
	ModelName string `json:"model_name" binding:"required,min=2,max=255"`
	BrandID   int    `json:"brand_id" binding:"required"` // FK -> pd_product_brands.brand_id
	ModelYear int    `json:"model_year" binding:"min=1900,max=2100"`
	Remark    string `json:"remark" binding:"max=500"`
	IsActive  *bool  `json:"is_active"`
}

// UpdateProductModelRequest DTO สำหรับอัพเดทรุ่นสินค้า
type UpdateProductModelRequest struct {
	ModelName string `json:"model_name" binding:"omitempty,min=2,max=255"`
	BrandID   int    `json:"brand_id" binding:"omitempty"`
	ModelYear int    `json:"model_year" binding:"min=1900,max=2100"`
	Remark    string `json:"remark" binding:"max=500"`
	IsActive  *bool  `json:"is_active"`
}

// ========== ProductColor DTOs ==========

// CreateProductColorRequest DTO สำหรับสร้างสีสินค้า
type CreateProductColorRequest struct {
	ColorName string `json:"color_name" binding:"required,min=2,max=255"`
	Remark    string `json:"remark" binding:"max=500"`
	IsActive  *bool  `json:"is_active"`
}

// UpdateProductColorRequest DTO สำหรับอัพเดทสีสินค้า
type UpdateProductColorRequest struct {
	ColorName string `json:"color_name" binding:"omitempty,min=2,max=255"`
	Remark    string `json:"remark" binding:"max=500"`
	IsActive  *bool  `json:"is_active"`
}
