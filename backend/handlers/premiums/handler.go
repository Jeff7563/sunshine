package premiums

// premiums handler จัดการการร้องขอที่เกี่ยวข้องกับ premiums เช่น การดึงข้อมูล premiums ทั้งหมด การดึงข้อมูล premium ตาม ID การสร้าง premium ใหม่ การอัปเดต premium และการลบ premium โดยใช้ PremiumRepository ในการเข้าถึงข้อมูลจากฐานข้อมูล และส่งผลลัพธ์กลับเป็น JSON ผ่าน Gin framework
import (
	"net/http"
	"strconv"
	premiumsentities "sunshine/entities/premiums"
	"sunshine/repositories"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	repo *repositories.PremiumRepository
}

func NewHandler() *Handler {
	return &Handler{repo: repositories.NewPremiumRepository()}
}

func (h *Handler) GetAllPremiums(c *gin.Context) {
	items, err := h.repo.GetAllPremiums()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, items)
}

func (h *Handler) GetPremiumByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	item, err := h.repo.GetPremiumByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Premium not found"})
		return
	}
	c.JSON(http.StatusOK, item)
}

func (h *Handler) CreatePremium(c *gin.Context) {
	var item premiumsentities.Premiums
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.repo.CreatePremium(&item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, item)
}

func (h *Handler) UpdatePremium(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var item premiumsentities.Premiums
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	item.PremiumID = id
	if err := h.repo.UpdatePremium(&item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, item)
}

func (h *Handler) DeletePremium(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeletePremium(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Premium deleted successfully"})
}

func (h *Handler) GetReportsOverview(c *gin.Context) {
	overview, err := h.repo.GetReportsOverview()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, overview)
}
