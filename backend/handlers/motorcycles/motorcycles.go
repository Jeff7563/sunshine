package motorcycles

import (
	"net/http"
	"strconv"
	motorcyclesentities "sunshine/entities/motorcycles"

	"github.com/gin-gonic/gin"
)

// ========== Motorcycles CRUD ==========

// GetAllMotorcycles ดึงข้อมูลมอเตอร์ไซค์ทั้งหมด
func (h *Handler) GetAllMotorcycles(c *gin.Context) {
	motorcycles, err := h.repo.GetAllMotorcycles()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, motorcycles)
}

// GetMotorcycleByID ดึงข้อมูลมอเตอร์ไซค์ตาม ID
func (h *Handler) GetMotorcycleByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	motorcycle, err := h.repo.GetMotorcycleByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Motorcycle not found"})
		return
	}
	c.JSON(http.StatusOK, motorcycle)
}

// CreateMotorcycle สร้างมอเตอร์ไซค์ใหม่
func (h *Handler) CreateMotorcycle(c *gin.Context) {
	var motorcycle motorcyclesentities.Motorcycles
	if err := c.ShouldBindJSON(&motorcycle); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.repo.CreateMotorcycle(&motorcycle); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, motorcycle)
}

// UpdateMotorcycle แก้ไขข้อมูลมอเตอร์ไซค์
func (h *Handler) UpdateMotorcycle(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var motorcycle motorcyclesentities.Motorcycles
	if err := c.ShouldBindJSON(&motorcycle); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	motorcycle.MotorcycleID = id
	if err := h.repo.UpdateMotorcycle(&motorcycle); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, motorcycle)
}

// DeleteMotorcycle ลบมอเตอร์ไซค์
func (h *Handler) DeleteMotorcycle(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteMotorcycle(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Motorcycle deleted successfully"})
}
