package motorcycles

import (
	"sunshine/shared"
	"strconv"
	motorcyclesentities "sunshine/entities/motorcycles"

	"github.com/gin-gonic/gin"
)

// ========== Brands CRUD ==========

// GetMotorcyclesBrands ดึงข้อมูลยี่ห้อมอเตอร์ไซค์ทั้งหมด
func (h *Handler) GetMotorcyclesBrands(c *gin.Context) {
	brands, err := h.repo.GetMotorcyclesBrands()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, brands)
}

// CreateBrand สร้างยี่ห้อมอเตอร์ไซค์ใหม่
func (h *Handler) CreateBrand(c *gin.Context) {
	var brand motorcyclesentities.MotorcyclesBrand
	if err := c.ShouldBindJSON(&brand); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateBrand(&brand); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, brand)
}

// UpdateBrand แก้ไขข้อมูลยี่ห้อมอเตอร์ไซค์
func (h *Handler) UpdateBrand(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var brand motorcyclesentities.MotorcyclesBrand
	if err := c.ShouldBindJSON(&brand); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	brand.BrandID = id
	if err := h.repo.UpdateBrand(&brand); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, brand)
}

// DeleteBrand ลบยี่ห้อมอเตอร์ไซค์
func (h *Handler) DeleteBrand(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteBrand(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Brand deleted successfully")
}


