package sell

import (
	"net/http"
	"strconv"
	sellentities "sunshine/entities/sell"
	"sunshine/repositories"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	repo *repositories.SellRepository
}

func NewHandler() *Handler {
	return &Handler{repo: repositories.NewSellRepository()}
}

func (h *Handler) GetAllSales(c *gin.Context) {
	items, err := h.repo.GetAllSales()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, items)
}

func (h *Handler) GetSaleByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	item, err := h.repo.GetSaleByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Sale not found"})
		return
	}
	c.JSON(http.StatusOK, item)
}

func (h *Handler) CreateSale(c *gin.Context) {
	var item sellentities.Sell
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.repo.CreateSale(&item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, item)
}

func (h *Handler) UpdateSale(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var item sellentities.Sell
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	item.SellID = id
	if err := h.repo.UpdateSale(&item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, item)
}

func (h *Handler) DeleteSale(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteSale(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Sale deleted successfully"})
}
