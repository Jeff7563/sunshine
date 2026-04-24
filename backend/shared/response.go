package shared

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// Request Types - โครงสร้างสำหรับรับ request ทั่วไป

// PaginationRequest ใช้สำหรับ pagination
type PaginationRequest struct {
	Page     int `json:"page" form:"page" binding:"omitempty,min=1"`           // หน้าที่ต้องการ (เริ่มจาก 1)
	PageSize int `json:"page_size" form:"page_size" binding:"omitempty,min=1"` // จำนวนรายการต่อหน้า
	Limit    int `json:"limit" form:"limit" binding:"omitempty,min=1"`         // จำนวนรายการสูงสุด
	Offset   int `json:"offset" form:"offset" binding:"omitempty,min=0"`       // ข้ามรายการ
}

// SearchRequest ใช้สำหรับค้นหาและกรอง
type SearchRequest struct {
	Query   string                 `json:"query" form:"query"`     // คำค้นหา
	Filters map[string]interface{} `json:"filters" form:"filters"` // ตัวกรอง
	SortBy  string                 `json:"sort_by" form:"sort_by"` // เรียงตาม field
	Order   string                 `json:"order" form:"order"`     // asc/desc
}

// IDRequest ใช้สำหรับรับ ID เดียว
type IDRequest struct {
	ID uint `json:"id" binding:"required,min=1"` // ID ที่ต้องการ
}

// IDsRequest ใช้สำหรับรับหลาย IDs
type IDsRequest struct {
	IDs []uint `json:"ids" binding:"required,min=1"` // รายการ IDs
}

// DeleteRequest ใช้สำหรับลบข้อมูล (อาจมี reason)
type DeleteRequest struct {
	ID     uint   `json:"id" binding:"required,min=1"` // ID ที่ต้องการลบ
	Reason string `json:"reason"`                      // เหตุผลในการลบ (optional)
}

// Response Types - โครงสร้างสำหรับส่ง response กลับ

// ErrorResponse โครงสร้างสำหรับส่ง error กลับ
type ErrorResponse struct {
	Error string `json:"error"`
}

// SuccessResponse โครงสร้างสำหรับส่ง success message กลับ
type SuccessResponse struct {
	Message string `json:"message"`
}

// PaginationResponse ใช้สำหรับส่ง pagination metadata กลับ
type PaginationResponse struct {
	Page       int `json:"page"`        // หน้าปัจจุบัน
	PageSize   int `json:"page_size"`   // จำนวนรายการต่อหน้า
	TotalItems int `json:"total_items"` // จำนวนรายการทั้งหมด
	TotalPages int `json:"total_pages"` // จำนวนหน้าทั้งหมด
}

// DataResponse ใช้สำหรับส่งข้อมูลพร้อม metadata
type DataResponse struct {
	Data       interface{}         `json:"data"`                 // ข้อมูล
	Pagination *PaginationResponse `json:"pagination,omitempty"` // pagination (optional)
}

// Response Helpers - ใช้สำหรับส่ง response กลับแบบสม่ำเสมอ

// RespondError ส่ง error response
func RespondError(c *gin.Context, statusCode int, message string) {
	c.JSON(statusCode, ErrorResponse{Error: message})
}

// RespondBadRequest ส่ง 400 Bad Request
func RespondBadRequest(c *gin.Context, err error) {
	c.JSON(http.StatusBadRequest, ErrorResponse{Error: err.Error()})
}

// RespondNotFound ส่ง 404 Not Found
func RespondNotFound(c *gin.Context, message string) {
	c.JSON(http.StatusNotFound, ErrorResponse{Error: message})
}

// RespondInternalError ส่ง 500 Internal Server Error
func RespondInternalError(c *gin.Context, err error) {
	c.JSON(http.StatusInternalServerError, ErrorResponse{Error: err.Error()})
}

// RespondUnauthorized ส่ง 401 Unauthorized
func RespondUnauthorized(c *gin.Context, message string) {
	c.JSON(http.StatusUnauthorized, ErrorResponse{Error: message})
}

// RespondForbidden ส่ง 403 Forbidden
func RespondForbidden(c *gin.Context, message string) {
	c.JSON(http.StatusForbidden, ErrorResponse{Error: message})
}

// RespondSuccess ส่ง success response
func RespondSuccess(c *gin.Context, message string) {
	c.JSON(http.StatusOK, SuccessResponse{Message: message})
}

// RespondJSON ส่ง JSON response พร้อม status code
func RespondJSON(c *gin.Context, statusCode int, data interface{}) {
	c.JSON(statusCode, data)
}

// RespondCreated ส่ง 201 Created พร้อมข้อมูล
func RespondCreated(c *gin.Context, data interface{}) {
	c.JSON(http.StatusCreated, data)
}

// RespondOK ส่ง 200 OK พร้อมข้อมูล
func RespondOK(c *gin.Context, data interface{}) {
	c.JSON(http.StatusOK, data)
}

// RespondWithPagination ส่ง 200 OK พร้อมข้อมูลและ pagination
func RespondWithPagination(c *gin.Context, data interface{}, pagination *PaginationResponse) {
	c.JSON(http.StatusOK, DataResponse{
		Data:       data,
		Pagination: pagination,
	})
}

// RespondData ส่ง data response พร้อม optional pagination
func RespondData(c *gin.Context, statusCode int, data interface{}, pagination *PaginationResponse) {
	c.JSON(statusCode, DataResponse{
		Data:       data,
		Pagination: pagination,
	})
}

// GetPaginationParams ดึง pagination parameters จาก query string
func GetPaginationParams(c *gin.Context, defaultPageSize int) PaginationRequest {
	var req PaginationRequest
	c.ShouldBindQuery(&req)

	// ตั้งค่า default
	if req.Page <= 0 {
		req.Page = 1
	}
	if req.PageSize <= 0 {
		if req.Limit > 0 {
			req.PageSize = req.Limit
		} else {
			req.PageSize = defaultPageSize
		}
	}

	// คำนวณ offset จาก page
	if req.Offset == 0 && req.Page > 0 {
		req.Offset = (req.Page - 1) * req.PageSize
	}

	return req
}

// CalculatePagination คำนวณ pagination metadata
func CalculatePagination(page, pageSize, totalItems int) *PaginationResponse {
	totalPages := (totalItems + pageSize - 1) / pageSize
	return &PaginationResponse{
		Page:       page,
		PageSize:   pageSize,
		TotalItems: totalItems,
		TotalPages: totalPages,
	}
}
