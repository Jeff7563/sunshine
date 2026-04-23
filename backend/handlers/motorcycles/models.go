package motorcycles

import (
	"sunshine/shared"
	"strconv"
	motorcyclesentities "sunshine/entities/motorcycles"

	"github.com/gin-gonic/gin"
)

// ========== Models CRUD ==========

// GetMotorcyclesModels ดึงข้อมูลรุ่นมอเตอร์ไซค์ทั้งหมด
func (h *Handler) GetMotorcyclesModels(c *gin.Context) {
	models, err := h.repo.GetMotorcyclesModels()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, models)
}

// CreateModel สร้างรุ่นมอเตอร์ไซค์ใหม่
func (h *Handler) CreateModel(c *gin.Context) {
	var model motorcyclesentities.MotorcyclesModel
	if err := c.ShouldBindJSON(&model); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateModel(&model); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, model)
}

// UpdateModel แก้ไขข้อมูลรุ่นมอเตอร์ไซค์
func (h *Handler) UpdateModel(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var model motorcyclesentities.MotorcyclesModel
	if err := c.ShouldBindJSON(&model); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	model.ModelID = id
	if err := h.repo.UpdateModel(&model); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, model)
}

// DeleteModel ลบรุ่นมอเตอร์ไซค์
func (h *Handler) DeleteModel(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteModel(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Model deleted successfully")
}


