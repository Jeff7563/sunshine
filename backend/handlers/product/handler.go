package product

import (
	"net/http"
	"strconv"
	productentities "sunshine/entities/product"
	"sunshine/repositories"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	repo *repositories.ProductRepository
}

func NewHandler() *Handler {
	return &Handler{repo: repositories.NewProductRepository()}
}

func (h *Handler) GetAllTypes(c *gin.Context) {
	items, err := h.repo.GetAllTypes()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, items)
}

func (h *Handler) GetTypeByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	item, err := h.repo.GetTypeByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Product type not found"})
		return
	}
	c.JSON(http.StatusOK, item)
}

func (h *Handler) CreateType(c *gin.Context) {
	var item productentities.ProductsType
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.repo.CreateType(&item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, item)
}

func (h *Handler) UpdateType(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var item productentities.ProductsType
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	item.TypeID = id
	if err := h.repo.UpdateType(&item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, item)
}

func (h *Handler) DeleteType(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.repo.DeleteType(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Product type deleted successfully"})
}
