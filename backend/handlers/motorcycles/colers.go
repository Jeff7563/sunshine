package motorcycles

import (
	"net/http"
	"strconv"
	motorcyclesentities "sunshine/entities/motorcycles"

	"github.com/gin-gonic/gin"
)

// ========== Colers CRUD ==========

// GetMotorcyclesColers ดึงข้อมูลสีมอเตอร์ไซค์ทั้งหมด
func (h *Handler) GetMotorcyclesColers(c *gin.Context) {
	colers, err := h.repo.GetMotorcyclesColers()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, colers)
}

// CreateColer สร้างสีมอเตอร์ไซค์ใหม่
func (h *Handler) CreateColer(c *gin.Context) {
	var coler motorcyclesentities.MotorcyclesColer
	if err := c.ShouldBindJSON(&coler); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.repo.CreateColer(&coler); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, coler)
}

// UpdateColer แก้ไขข้อมูลสีมอเตอร์ไซค์
func (h *Handler) UpdateColer(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var coler motorcyclesentities.MotorcyclesColer
	if err := c.ShouldBindJSON(&coler); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	coler.ColerID = id
	if err := h.repo.UpdateColer(&coler); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, coler)
}

// DeleteColer ลบสีมอเตอร์ไซค์
func (h *Handler) DeleteColer(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteColer(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Coler deleted successfully"})
}
