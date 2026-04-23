package motorcycles

import (
	"sunshine/shared"
	"strconv"
	motorcyclesentities "sunshine/entities/motorcycles"

	"github.com/gin-gonic/gin"
)

// ========== Motorcycles CRUD ==========

// GetAllMotorcycles ดึงข้อมูลมอเตอร์ไซค์ทั้งหมด
func (h *Handler) GetAllMotorcycles(c *gin.Context) {
	motorcycles, err := h.repo.GetAllMotorcycles()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, motorcycles)
}

// GetMotorcycleByID ดึงข้อมูลมอเตอร์ไซค์ตาม ID
func (h *Handler) GetMotorcycleByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	motorcycle, err := h.repo.GetMotorcycleByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Motorcycle not found")
		return
	}
	shared.RespondOK(c, motorcycle)
}

// CreateMotorcycle สร้างมอเตอร์ไซค์ใหม่
func (h *Handler) CreateMotorcycle(c *gin.Context) {
	var motorcycle motorcyclesentities.Motorcycles
	if err := c.ShouldBindJSON(&motorcycle); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateMotorcycle(&motorcycle); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, motorcycle)
}

// UpdateMotorcycle แก้ไขข้อมูลมอเตอร์ไซค์
func (h *Handler) UpdateMotorcycle(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var motorcycle motorcyclesentities.Motorcycles
	if err := c.ShouldBindJSON(&motorcycle); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	motorcycle.MotorcycleID = id
	if err := h.repo.UpdateMotorcycle(&motorcycle); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, motorcycle)
}

// DeleteMotorcycle ลบมอเตอร์ไซค์
func (h *Handler) DeleteMotorcycle(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteMotorcycle(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Motorcycle deleted successfully")
}


