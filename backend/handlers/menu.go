package handlers

import (
	"net/http"
	"strconv"

	accountentities "sunshine/entities/accounts"
	"sunshine/repositories"

	"github.com/gin-gonic/gin"
)

type MenuHandler struct {
	menuRepo *repositories.MenuRepository
}

func NewMenuHandler() *MenuHandler {
	return &MenuHandler{
		menuRepo: repositories.NewMenuRepository(),
	}
}

type MenuResponse struct {
	ID          uint            `json:"id"`
	Name        string          `json:"name"`
	Code        string          `json:"code"`
	Path        string          `json:"path"`
	Icon        string          `json:"icon"`
	OrderNum    int             `json:"order_num"`
	ParentID    *uint           `json:"parent_id"`
	Children    []MenuResponse  `json:"children,omitempty"`
	Permissions map[string]bool `json:"permissions,omitempty"`
}

func (h *MenuHandler) GetAllMenus(c *gin.Context) {
	menus, err := h.menuRepo.GetAllMenus()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	var menuResponses []MenuResponse
	for _, menu := range menus {
		menuResponses = append(menuResponses, MenuResponse{
			ID:       menu.ID,
			Name:     menu.Name,
			Code:     menu.Code,
			Path:     menu.Path,
			Icon:     menu.Icon,
			OrderNum: menu.OrderNum,
			ParentID: menu.ParentID,
		})
	}
	c.JSON(http.StatusOK, menuResponses)
}

func (h *MenuHandler) CreateMenu(c *gin.Context) {
	var menu accountentities.Menu
	if err := c.ShouldBindJSON(&menu); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	menu.IsActive = true
	if err := h.menuRepo.CreateMenu(&menu); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, menu)
}

func (h *MenuHandler) UpdateMenu(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var menu accountentities.Menu
	if err := c.ShouldBindJSON(&menu); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	menu.ID = uint(id)
	if err := h.menuRepo.UpdateMenu(&menu); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, menu)
}

func (h *MenuHandler) DeleteMenu(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.menuRepo.DeleteMenu(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Menu deleted successfully"})
}

func (h *MenuHandler) GetMyMenus(c *gin.Context) {
	accUser, _ := c.Get("AccUser")
	userMenus, err := h.menuRepo.GetUserMenus(accUser.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	var menuResponses []MenuResponse
	for _, userMenu := range userMenus {
		menuResponses = append(menuResponses, MenuResponse{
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

func (h *MenuHandler) CheckMyMenuAccess(c *gin.Context) {
	accUser, _ := c.Get("AccUser")
	menuCode := c.Param("menu_code")
	action := c.Query("action")
	if action == "" {
		action = "view"
	}
	hasAccess, err := h.menuRepo.CheckUserPermission(accUser.(string), menuCode, action)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"has_access": hasAccess})
}

func (h *MenuHandler) GetAllUsers(c *gin.Context) {
	users, err := h.menuRepo.GetAllUsersWithPermissions()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, users)
}

func (h *MenuHandler) GetUserPermissions(c *gin.Context) {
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

func (h *MenuHandler) SetUserPermissions(c *gin.Context) {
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

func (h *MenuHandler) SeedDefaultData(c *gin.Context) {
	accUser, _ := c.Get("AccUser")

	// สร้าง Parent Menus ก่อน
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

	// สร้าง Child Menus ภายใต้ Business
	businessID := parentMenus[1].ID
	businessMenus := []accountentities.Menu{
		{Name: "Motorcycles", Code: "motorcycles", Path: "/motorcycles", Icon: "Bike", OrderNum: 1, ParentID: &businessID, IsActive: true},
		{Name: "Products", Code: "products", Path: "/products", Icon: "Package", OrderNum: 2, ParentID: &businessID, IsActive: true},
		{Name: "Sales", Code: "sales", Path: "/sales", Icon: "ShoppingCart", OrderNum: 3, ParentID: &businessID, IsActive: true},
		{Name: "Insurance", Code: "insurance", Path: "/insurance", Icon: "Shield", OrderNum: 4, ParentID: &businessID, IsActive: true},
	}

	for i := range businessMenus {
		if err := h.menuRepo.CreateMenu(&businessMenus[i]); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
	}

	// สร้าง Child Menus ภายใต้ Administration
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

	// รวมเมนูทั้งหมดเพื่อกำหนดสิทธิ์
	allMenus := append([]accountentities.Menu{}, parentMenus...)
	allMenus = append(allMenus, businessMenus...)
	allMenus = append(allMenus, adminMenus...)

	// กำหนดสิทธิ์เต็มทุกเมนูให้ผู้ใช้ที่เรียก seed
	for _, menu := range allMenus {
		userMenu := accountentities.UserMenu{
			AccUser:    accUser.(string),
			MenuID:     menu.ID,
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
