package motorcycles

import motorcyclesrepo "sunshine/repositories/motorcycles"

// Handler จัดการคำขอที่เกี่ยวข้องกับมอเตอร์ไซค์ทั้งหมด
type Handler struct {
	repo *motorcyclesrepo.MotorcyclesRepository
}

// NewHandler สร้าง handler ใหม่สำหรับจัดการ motorcycles
func NewHandler() *Handler {
	return &Handler{
		repo: motorcyclesrepo.NewMotorcyclesRepository(),
	}
}

