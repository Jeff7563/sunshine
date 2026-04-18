package motorcycles

import (
	"net/http"
	"strconv"
	motorcyclesentities "sunshine/entities/motorcycles"

	"github.com/gin-gonic/gin"
)

// ========== Models CRUD ==========

// GetMotorcyclesModels ดึงข้อมูลรุ่นมอเตอร์ไซค์ทั้งหมด
func (h *Handler) GetMotorcyclesModels(c *gin.Context) {
	models, err := h.repo.GetMotorcyclesModels()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, models)
}

// CreateModel สร้างรุ่นมอเตอร์ไซค์ใหม่
func (h *Handler) CreateModel(c *gin.Context) {
	var model motorcyclesentities.MotorcyclesModel
	if err := c.ShouldBindJSON(&model); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.repo.CreateModel(&model); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, model)
}

// UpdateModel แก้ไขข้อมูลรุ่นมอเตอร์ไซค์
func (h *Handler) UpdateModel(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var model motorcyclesentities.MotorcyclesModel
	if err := c.ShouldBindJSON(&model); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	model.ModelID = id
	if err := h.repo.UpdateModel(&model); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, model)
}

// DeleteModel ลบรุ่นมอเตอร์ไซค์
func (h *Handler) DeleteModel(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteModel(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Model deleted successfully"})
}
