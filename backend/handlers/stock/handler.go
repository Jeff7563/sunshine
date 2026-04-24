package stock

import (
	"errors"
	"strconv"
	stockentities "sunshine/entities/stock"
	stockrepo "sunshine/repositories/stock"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	repo *stockrepo.StockRepository
}

func NewHandler() *Handler {
	return &Handler{repo: stockrepo.NewStockRepository()}
}

func (h *Handler) GetAllBranches(c *gin.Context) {
	items, err := h.repo.GetAllBranches()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetBranchByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetBranchByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Branch not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateBranch(c *gin.Context) {
	var item stockentities.Branch
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateBranch(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateBranch(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item stockentities.Branch
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.BranchID = id
	if err := h.repo.UpdateBranch(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteBranch(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteBranch(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Branch deleted successfully")
}

func (h *Handler) GetAllWarehouses(c *gin.Context) {
	items, err := h.repo.GetAllWarehouses()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetWarehouseByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetWarehouseByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Warehouse not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateWarehouse(c *gin.Context) {
	var item stockentities.Warehouse
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateWarehouse(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateWarehouse(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item stockentities.Warehouse
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.WarehouseID = id
	if err := h.repo.UpdateWarehouse(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteWarehouse(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteWarehouse(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Warehouse deleted successfully")
}

func (h *Handler) GetAllStockItems(c *gin.Context) {
	items, err := h.repo.GetAllStockItems()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetStockItemByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetStockItemByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Stock item not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateStockItem(c *gin.Context) {
	var item stockentities.StockItem
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateStockItem(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateStockItem(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item stockentities.StockItem
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.StockID = id
	if err := h.repo.UpdateStockItem(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteStockItem(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteStockItem(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Stock item deleted successfully")
}
