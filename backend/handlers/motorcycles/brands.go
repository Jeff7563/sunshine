package motorcycles

import (
	"net/http"
	"strconv"
	motorcyclesentities "sunshine/entities/motorcycles"

	"github.com/gin-gonic/gin"
)

// ========== Brands CRUD ==========

// GetMotorcyclesBrands ดึงข้อมูลยี่ห้อมอเตอร์ไซค์ทั้งหมด
func (h *Handler) GetMotorcyclesBrands(c *gin.Context) {
	brands, err := h.repo.GetMotorcyclesBrands()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, brands)
}

// CreateBrand สร้างยี่ห้อมอเตอร์ไซค์ใหม่
func (h *Handler) CreateBrand(c *gin.Context) {
	var brand motorcyclesentities.MotorcyclesBrand
	if err := c.ShouldBindJSON(&brand); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.repo.CreateBrand(&brand); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, brand)
}

// UpdateBrand แก้ไขข้อมูลยี่ห้อมอเตอร์ไซค์
func (h *Handler) UpdateBrand(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var brand motorcyclesentities.MotorcyclesBrand
	if err := c.ShouldBindJSON(&brand); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	brand.BrandID = id
	if err := h.repo.UpdateBrand(&brand); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, brand)
}

// DeleteBrand ลบยี่ห้อมอเตอร์ไซค์
func (h *Handler) DeleteBrand(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteBrand(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Brand deleted successfully"})
}
