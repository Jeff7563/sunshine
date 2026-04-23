package motorcycles

import (
	"sunshine/shared"
	"strconv"
	motorcyclesentities "sunshine/entities/motorcycles"

	"github.com/gin-gonic/gin"
)

// ========== Grades CRUD ==========

// GetMotorcyclesGrades ดึงข้อมูลเกรดมอเตอร์ไซค์ทั้งหมด
func (h *Handler) GetMotorcyclesGrades(c *gin.Context) {
	grades, err := h.repo.GetMotorcyclesGrades()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, grades)
}

// CreateGrade สร้างเกรดมอเตอร์ไซค์ใหม่
func (h *Handler) CreateGrade(c *gin.Context) {
	var grade motorcyclesentities.MotorcyclesGrade
	if err := c.ShouldBindJSON(&grade); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateGrade(&grade); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, grade)
}

// UpdateGrade แก้ไขข้อมูลเกรดมอเตอร์ไซค์
func (h *Handler) UpdateGrade(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var grade motorcyclesentities.MotorcyclesGrade
	if err := c.ShouldBindJSON(&grade); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	grade.GradeID = id
	if err := h.repo.UpdateGrade(&grade); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, grade)
}

// DeleteGrade ลบเกรดมอเตอร์ไซค์
func (h *Handler) DeleteGrade(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteGrade(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Grade deleted successfully")
}


