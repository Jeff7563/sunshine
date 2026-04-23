package motorcycles

import (
	"sunshine/shared"
	"strconv"
	motorcyclesentities "sunshine/entities/motorcycles"

	"github.com/gin-gonic/gin"
)

// ========== Types CRUD ==========

// GetMotorcyclesTypes ดึงข้อมูลประเภทมอเตอร์ไซค์ทั้งหมด
func (h *Handler) GetMotorcyclesTypes(c *gin.Context) {
	types, err := h.repo.GetMotorcyclesTypes()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, types)
}

// CreateType สร้างประเภทมอเตอร์ไซค์ใหม่
func (h *Handler) CreateType(c *gin.Context) {
	var motorcycleType motorcyclesentities.MotorcyclesTypes
	if err := c.ShouldBindJSON(&motorcycleType); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateType(&motorcycleType); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, motorcycleType)
}

// UpdateType แก้ไขข้อมูลประเภทมอเตอร์ไซค์
func (h *Handler) UpdateType(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var motorcycleType motorcyclesentities.MotorcyclesTypes
	if err := c.ShouldBindJSON(&motorcycleType); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	motorcycleType.TypeID = id
	if err := h.repo.UpdateType(&motorcycleType); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, motorcycleType)
}

// DeleteType ลบประเภทมอเตอร์ไซค์
func (h *Handler) DeleteType(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteType(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Type deleted successfully")
}


