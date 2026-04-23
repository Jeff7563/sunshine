package product

import (
	"strconv"
	"sunshine/shared"
	productentities "sunshine/entities/product"
	productrepo "sunshine/repositories/product"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	repo *productrepo.ProductRepository
}

func NewHandler() *Handler {
	return &Handler{repo: productrepo.NewProductRepository()}
}

func (h *Handler) GetAllTypes(c *gin.Context) {
	items, err := h.repo.GetAllTypes()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetTypeByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	item, err := h.repo.GetTypeByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Product type not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateType(c *gin.Context) {
	var item productentities.ProductsType
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateType(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateType(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var item productentities.ProductsType
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.TypeID = id
	if err := h.repo.UpdateType(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteType(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteType(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Product type deleted successfully")
}


