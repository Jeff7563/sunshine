package products

import (
	"errors"
	"strconv"
	productsentities "sunshine/entities/products"
	productsrepo "sunshine/repositories/products"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	repo *productsrepo.ProductRepository
}

func NewHandler() *Handler {
	return &Handler{repo: productsrepo.NewProductRepository()}
}

func (h *Handler) GetAllCategories(c *gin.Context) {
	items, err := h.repo.GetAllCategories()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetCategoryByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetCategoryByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Product category not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateCategory(c *gin.Context) {
	var item productsentities.ProductCategory
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateCategory(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateCategory(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item productsentities.ProductCategory
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.CategoryID = id
	if err := h.repo.UpdateCategory(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteCategory(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteCategory(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Product category deleted successfully")
}

// ========== ProductBrand CRUD Handlers ==========

func (h *Handler) GetAllBrands(c *gin.Context) {
	items, err := h.repo.GetAllBrands()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetBrandByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetBrandByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Product brand not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateBrand(c *gin.Context) {
	var item productsentities.ProductBrand
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateBrand(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateBrand(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item productsentities.ProductBrand
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.BrandID = id
	if err := h.repo.UpdateBrand(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteBrand(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteBrand(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Product brand deleted successfully")
}

// ========== ProductGroup CRUD Handlers ==========

func (h *Handler) GetAllGroups(c *gin.Context) {
	items, err := h.repo.GetAllGroups()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetGroupByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetGroupByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Product group not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateGroup(c *gin.Context) {
	var item productsentities.ProductGroup
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateGroup(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateGroup(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item productsentities.ProductGroup
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.GroupID = id
	if err := h.repo.UpdateGroup(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteGroup(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteGroup(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Product group deleted successfully")
}

// ========== ProductModel CRUD Handlers ==========

func (h *Handler) GetAllModels(c *gin.Context) {
	items, err := h.repo.GetAllModels()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetModelByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetModelByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Product model not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateModel(c *gin.Context) {
	var item productsentities.ProductModel
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateModel(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateModel(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item productsentities.ProductModel
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.ModelID = id
	if err := h.repo.UpdateModel(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteModel(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteModel(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Product model deleted successfully")
}

// ========== ProductColor CRUD Handlers ==========

func (h *Handler) GetAllColors(c *gin.Context) {
	items, err := h.repo.GetAllColors()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetColorByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetColorByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Product color not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateColor(c *gin.Context) {
	var item productsentities.ProductColor
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateColor(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateColor(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item productsentities.ProductColor
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.ColorID = id
	if err := h.repo.UpdateColor(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteColor(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteColor(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Product color deleted successfully")
}
