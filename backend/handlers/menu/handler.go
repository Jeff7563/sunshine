package menu

import (
	"errors"
	"net/http"
	"strconv"

	accountentities "sunshine/entities/accounts"
	"sunshine/repositories"
	"sunshine/services"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Handler struct {
	menuService *services.MenuService
}

func NewHandler() *Handler {
	return &Handler{menuService: services.NewMenuService(repositories.NewMenuRepository())}
}

type Response struct {
	ID          uint            `json:"id"`
	Name        string          `json:"name"`
	Code        string          `json:"code"`
	Path        string          `json:"path"`
	Icon        string          `json:"icon"`
	OrderNum    int             `json:"order_num"`
	ParentID    *uint           `json:"parent_id"`
	Permissions map[string]bool `json:"permissions,omitempty"`
}

func currentAccUser(c *gin.Context) (string, bool) {
	if accUser, exists := c.Get("AccUser"); exists {
		if value, ok := accUser.(string); ok && value != "" {
			return value, true
		}
	}

	if username, exists := c.Get("username"); exists {
		if value, ok := username.(string); ok && value != "" {
			return value, true
		}
	}

	return "", false
}

func (h *Handler) GetAllMenus(c *gin.Context) {
	menus, err := h.menuService.ListMenus()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	var menuResponses []Response
	for _, item := range menus {
		menuResponses = append(menuResponses, Response{
			ID:       item.ID,
			Name:     item.Name,
			Code:     item.Code,
			Path:     item.Path,
			Icon:     item.Icon,
			OrderNum: item.OrderNum,
			ParentID: item.ParentID,
		})
	}
	c.JSON(http.StatusOK, menuResponses)
}

func (h *Handler) CreateMenu(c *gin.Context) {
	var item accountentities.Menu
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	created, err := h.menuService.CreateMenu(item)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, created)
}

func (h *Handler) UpdateMenu(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid menu id"})
		return
	}

	var item accountentities.Menu
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	updated, err := h.menuService.UpdateMenu(uint(id), item)
	if err != nil {
		status := http.StatusInternalServerError
		if errors.Is(err, gorm.ErrRecordNotFound) {
			status = http.StatusNotFound
		}
		c.JSON(status, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, updated)
}

func (h *Handler) DeleteMenu(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid menu id"})
		return
	}
	if err := h.menuService.DeleteMenu(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Menu deleted successfully"})
}

func (h *Handler) GetMyMenus(c *gin.Context) {
	accUser, ok := currentAccUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	userMenus, err := h.menuService.GetMyMenus(accUser)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	var menuResponses []Response
	for _, userMenu := range userMenus {
		if userMenu.Menu == nil {
			continue
		}

		menuResponses = append(menuResponses, Response{
			ID:       userMenu.Menu.ID,
			Name:     userMenu.Menu.Name,
			Code:     userMenu.Menu.Code,
			Path:     userMenu.Menu.Path,
			Icon:     userMenu.Menu.Icon,
			OrderNum: userMenu.Menu.OrderNum,
			ParentID: userMenu.Menu.ParentID,
			Permissions: map[string]bool{
				"view":    userMenu.CanView,
				"create":  userMenu.CanCreate,
				"update":  userMenu.CanUpdate,
				"delete":  userMenu.CanDelete,
				"export":  userMenu.CanExport,
				"print":   userMenu.CanPrint,
				"approve": userMenu.CanApprove,
			},
		})
	}
	c.JSON(http.StatusOK, menuResponses)
}

func (h *Handler) CheckMyMenuAccess(c *gin.Context) {
	accUser, ok := currentAccUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	menuCode := c.Param("code")
	action := c.Query("action")
	hasAccess, err := h.menuService.HasAccess(accUser, menuCode, action)
	if err != nil {
		status := http.StatusInternalServerError
		if errors.Is(err, services.ErrInvalidPermissionAction) {
			status = http.StatusBadRequest
		}
		c.JSON(status, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"has_access": hasAccess})
}

func (h *Handler) GetAllUsers(c *gin.Context) {
	accUsers, err := h.menuService.ListAccUsersWithPermissions()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, accUsers)
}

func (h *Handler) GetUserPermissions(c *gin.Context) {
	accUser := c.Param("accUser")
	userMenus, err := h.menuService.GetAccPermissions(accUser)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	type PermissionResponse struct {
		MenuID     uint   `json:"menu_id"`
		MenuCode   string `json:"menu_code"`
		MenuName   string `json:"menu_name"`
		CanView    bool   `json:"can_view"`
		CanCreate  bool   `json:"can_create"`
		CanUpdate  bool   `json:"can_update"`
		CanDelete  bool   `json:"can_delete"`
		CanExport  bool   `json:"can_export"`
		CanPrint   bool   `json:"can_print"`
		CanApprove bool   `json:"can_approve"`
	}
	var permissions []PermissionResponse
	for _, userMenu := range userMenus {
		if userMenu.Menu == nil {
			continue
		}

		permissions = append(permissions, PermissionResponse{
			MenuID:     userMenu.MenuID,
			MenuCode:   userMenu.Menu.Code,
			MenuName:   userMenu.Menu.Name,
			CanView:    userMenu.CanView,
			CanCreate:  userMenu.CanCreate,
			CanUpdate:  userMenu.CanUpdate,
			CanDelete:  userMenu.CanDelete,
			CanExport:  userMenu.CanExport,
			CanPrint:   userMenu.CanPrint,
			CanApprove: userMenu.CanApprove,
		})
	}
	c.JSON(http.StatusOK, permissions)
}

type SetPermissionsRequest struct {
	AccUser     string `json:"acc_user"`
	Username    string `json:"username,omitempty"`
	Permissions []struct {
		MenuID     uint `json:"menu_id" binding:"required"`
		CanView    bool `json:"can_view"`
		CanCreate  bool `json:"can_create"`
		CanUpdate  bool `json:"can_update"`
		CanDelete  bool `json:"can_delete"`
		CanExport  bool `json:"can_export"`
		CanPrint   bool `json:"can_print"`
		CanApprove bool `json:"can_approve"`
	} `json:"permissions" binding:"required"`
}

func (h *Handler) SetUserPermissions(c *gin.Context) {
	var req SetPermissionsRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	accUser := req.AccUser
	if accUser == "" {
		accUser = req.Username
	}
	if accUser == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "acc_user is required"})
		return
	}
	inputs := make([]services.AccPermissionInput, 0, len(req.Permissions))
	for _, perm := range req.Permissions {
		inputs = append(inputs, services.AccPermissionInput{
			MenuID:     perm.MenuID,
			CanView:    perm.CanView,
			CanCreate:  perm.CanCreate,
			CanUpdate:  perm.CanUpdate,
			CanDelete:  perm.CanDelete,
			CanExport:  perm.CanExport,
			CanPrint:   perm.CanPrint,
			CanApprove: perm.CanApprove,
		})
	}
	if err := h.menuService.SetAccPermissions(accUser, inputs); err != nil {
		status := http.StatusInternalServerError
		if errors.Is(err, gorm.ErrRecordNotFound) {
			status = http.StatusBadRequest
		}
		c.JSON(status, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Permissions updated successfully"})
}

func (h *Handler) SeedDefaultData(c *gin.Context) {
	accUser, ok := currentAccUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	totalMenus, err := h.menuService.SeedDefaultData(accUser)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Default menus and permissions seeded successfully", "total_menus": totalMenus})
}
