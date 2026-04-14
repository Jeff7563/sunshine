package menu

import (
	"net/http"
	"strconv"

	accountentities "sunshine/entities/accounts"
	"sunshine/repositories"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	menuRepo *repositories.MenuRepository
}

func NewHandler() *Handler {
	return &Handler{menuRepo: repositories.NewMenuRepository()}
}

type Response struct {
	ID          uint            `json:"id"`
	Name        string          `json:"name"`
	Code        string          `json:"code"`
	Path        string          `json:"path"`
	Icon        string          `json:"icon"`
	OrderNum    int             `json:"order_num"`
	ParentID    *uint           `json:"parent_id"`
	Children    []Response      `json:"children,omitempty"`
	Permissions map[string]bool `json:"permissions,omitempty"`
}

func currentUsername(c *gin.Context) (string, bool) {
	if username, exists := c.Get("username"); exists {
		if value, ok := username.(string); ok && value != "" {
			return value, true
		}
	}

	if username, exists := c.Get("AccUser"); exists {
		if value, ok := username.(string); ok && value != "" {
			return value, true
		}
	}

	return "", false
}

func (h *Handler) GetAllMenus(c *gin.Context) {
	menus, err := h.menuRepo.GetAllMenus()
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
	item.IsActive = true
	if err := h.menuRepo.CreateMenu(&item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, item)
}

func (h *Handler) UpdateMenu(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var item accountentities.Menu
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	item.ID = uint(id)
	if err := h.menuRepo.UpdateMenu(&item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, item)
}

func (h *Handler) DeleteMenu(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.menuRepo.DeleteMenu(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Menu deleted successfully"})
}

func (h *Handler) GetMyMenus(c *gin.Context) {
	username, ok := currentUsername(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	userMenus, err := h.menuRepo.GetUserMenus(username)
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
	username, ok := currentUsername(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	menuCode := c.Param("code")
	action := c.Query("action")
	if action == "" {
		action = "view"
	}
	hasAccess, err := h.menuRepo.CheckUserPermission(username, menuCode, action)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"has_access": hasAccess})
}

func (h *Handler) GetAllUsers(c *gin.Context) {
	users, err := h.menuRepo.GetAllUsersWithPermissions()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, users)
}

func (h *Handler) GetUserPermissions(c *gin.Context) {
	accUser := c.Param("username")
	userMenus, err := h.menuRepo.GetUserPermissions(accUser)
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
	Username    string `json:"username" binding:"required"`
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
	var userMenus []accountentities.UserMenu
	for _, perm := range req.Permissions {
		userMenus = append(userMenus, accountentities.UserMenu{
			AccUser:    req.Username,
			MenuID:     perm.MenuID,
			CanView:    perm.CanView,
			CanCreate:  perm.CanCreate,
			CanUpdate:  perm.CanUpdate,
			CanDelete:  perm.CanDelete,
			CanExport:  perm.CanExport,
			CanPrint:   perm.CanPrint,
			CanApprove: perm.CanApprove,
			IsActive:   true,
		})
	}
	if err := h.menuRepo.SetUserPermissionsBulk(req.Username, userMenus); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Permissions updated successfully"})
}

func (h *Handler) SeedDefaultData(c *gin.Context) {
	username, ok := currentUsername(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	parentMenus := []accountentities.Menu{
		{Name: "Dashboard", Code: "dashboard", Path: "/", Icon: "Home", OrderNum: 1, IsActive: true},
		{Name: "Business", Code: "business", Path: "#", Icon: "Briefcase", OrderNum: 2, IsActive: true},
		{Name: "Administration", Code: "administration", Path: "#", Icon: "Settings", OrderNum: 3, IsActive: true},
	}

	for i := range parentMenus {
		if err := h.menuRepo.CreateMenu(&parentMenus[i]); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
	}

	businessID := parentMenus[1].ID
	businessMenus := []accountentities.Menu{
		{Name: "Motorcycles", Code: "motorcycles", Path: "/motorcycles", Icon: "Bike", OrderNum: 1, ParentID: &businessID, IsActive: true},
		{Name: "Stock", Code: "stock", Path: "/stock", Icon: "Boxes", OrderNum: 2, ParentID: &businessID, IsActive: true},
		{Name: "Products", Code: "products", Path: "/products", Icon: "Package", OrderNum: 3, ParentID: &businessID, IsActive: true},
		{Name: "Sales", Code: "sales", Path: "/sales", Icon: "ShoppingCart", OrderNum: 4, ParentID: &businessID, IsActive: true},
		{Name: "Insurance", Code: "insurance", Path: "/insurance", Icon: "Shield", OrderNum: 5, ParentID: &businessID, IsActive: true},
	}

	for i := range businessMenus {
		if err := h.menuRepo.CreateMenu(&businessMenus[i]); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
	}

	adminID := parentMenus[2].ID
	adminMenus := []accountentities.Menu{
		{Name: "Accounts", Code: "accounts", Path: "/accounts", Icon: "Users", OrderNum: 1, ParentID: &adminID, IsActive: true},
		{Name: "Permissions", Code: "permissions", Path: "/permissions", Icon: "Lock", OrderNum: 2, ParentID: &adminID, IsActive: true},
		{Name: "Settings", Code: "settings", Path: "/settings", Icon: "Settings", OrderNum: 3, ParentID: &adminID, IsActive: true},
	}

	for i := range adminMenus {
		if err := h.menuRepo.CreateMenu(&adminMenus[i]); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
	}

	allMenus := append([]accountentities.Menu{}, parentMenus...)
	allMenus = append(allMenus, businessMenus...)
	allMenus = append(allMenus, adminMenus...)

	for _, item := range allMenus {
		userMenu := accountentities.UserMenu{
			AccUser:    username,
			MenuID:     item.ID,
			CanView:    true,
			CanCreate:  true,
			CanUpdate:  true,
			CanDelete:  true,
			CanExport:  true,
			CanPrint:   true,
			CanApprove: true,
			IsActive:   true,
		}
		if err := h.menuRepo.SetUserPermission(&userMenu); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "Default menus and permissions seeded successfully", "total_menus": len(allMenus)})
}
