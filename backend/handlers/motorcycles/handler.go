package motorcycles

import "sunshine/repositories"

// Handler จัดการคำขอที่เกี่ยวข้องกับมอเตอร์ไซค์ทั้งหมด
type Handler struct {
	repo *repositories.MotorcyclesRepository
}

// NewHandler สร้าง handler ใหม่สำหรับจัดการ motorcycles
func NewHandler() *Handler {
	return &Handler{
		repo: repositories.NewMotorcyclesRepository(),
	}
}
