package premiums

// premiums handler จัดการการร้องขอที่เกี่ยวข้องกับ premiums เช่น การดึงข้อมูล premiums ทั้งหมด การดึงข้อมูล premium ตาม ID การสร้าง premium ใหม่ การอัปเดต premium และการลบ premium โดยใช้ PremiumRepository ในการเข้าถึงข้อมูลจากฐานข้อมูล และส่งผลลัพธ์กลับเป็น JSON ผ่าน Gin framework
import (
	"errors"
	"strconv"
	premiumsentities "sunshine/entities/premiums"
	premiumrepo "sunshine/repositories/premium"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	repo *premiumrepo.PremiumRepository
}

func NewHandler() *Handler {
	return &Handler{repo: premiumrepo.NewPremiumRepository()}
}

func (h *Handler) GetAllPremiums(c *gin.Context) {
	items, err := h.repo.GetAllPremiums()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetPremiumByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetPremiumByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Premium not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreatePremium(c *gin.Context) {
	var item premiumsentities.Premiums
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreatePremium(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdatePremium(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item premiumsentities.Premiums
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.PremiumID = id
	if err := h.repo.UpdatePremium(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeletePremium(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeletePremium(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Premium deleted successfully")
}

func (h *Handler) GetReportsOverview(c *gin.Context) {
	overview, err := h.repo.GetReportsOverview()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, overview)
}
