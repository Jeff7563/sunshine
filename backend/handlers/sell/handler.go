package sell

import (
	"strconv"
	"sunshine/shared"
	sellentities "sunshine/entities/sell"
	sellrepo "sunshine/repositories/sell"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	repo *sellrepo.SellRepository
}

func NewHandler() *Handler {
	return &Handler{repo: sellrepo.NewSellRepository()}
}

func (h *Handler) GetAllSales(c *gin.Context) {
	items, err := h.repo.GetAllSales()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetSaleByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	item, err := h.repo.GetSaleByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Sale not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateSale(c *gin.Context) {
	var item sellentities.Sell
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateSale(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateSale(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var item sellentities.Sell
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.SellID = id
	if err := h.repo.UpdateSale(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteSale(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteSale(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Sale deleted successfully")
}

