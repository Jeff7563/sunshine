package motorcycles

import (
	"net/http"
	"strconv"
	motorcyclesentities "sunshine/entities/motorcycles"

	"github.com/gin-gonic/gin"
)

// ========== Types CRUD ==========

// GetMotorcyclesTypes ดึงข้อมูลประเภทมอเตอร์ไซค์ทั้งหมด
func (h *Handler) GetMotorcyclesTypes(c *gin.Context) {
	types, err := h.repo.GetMotorcyclesTypes()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, types)
}

// CreateType สร้างประเภทมอเตอร์ไซค์ใหม่
func (h *Handler) CreateType(c *gin.Context) {
	var motorcycleType motorcyclesentities.MotorcyclesTypes
	if err := c.ShouldBindJSON(&motorcycleType); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.repo.CreateType(&motorcycleType); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, motorcycleType)
}

// UpdateType แก้ไขข้อมูลประเภทมอเตอร์ไซค์
func (h *Handler) UpdateType(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var motorcycleType motorcyclesentities.MotorcyclesTypes
	if err := c.ShouldBindJSON(&motorcycleType); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	motorcycleType.TypeID = id
	if err := h.repo.UpdateType(&motorcycleType); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, motorcycleType)
}

// DeleteType ลบประเภทมอเตอร์ไซค์
func (h *Handler) DeleteType(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteType(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Type deleted successfully"})
}
