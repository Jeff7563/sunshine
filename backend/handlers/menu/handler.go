package menu

import (
	"sunshine/shared"
	"errors"
	"net/http"
	"strconv"

	authdto "sunshine/dto/auth"
	accountentities "sunshine/entities/accounts"
	menurepo "sunshine/repositories/menu"
	menuservice "sunshine/services/menu"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Handler struct {
	menuService *menuservice.MenuService
}

func NewHandler() *Handler {
	return &Handler{menuService: menuservice.NewMenuService(menurepo.NewMenuRepository())}
}

func (h *Handler) GetService() *menuservice.MenuService {
	return h.menuService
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
		shared.RespondInternalError(c, err)
		return
	}
	var menuResponses []authdto.MenuResponse
	for _, item := range menus {
		menuResponses = append(menuResponses, authdto.MenuResponse{
			ID:            item.ID,
			Name:          item.Name,
			Code:          item.Code,
			Path:          item.Path,
			Icon:          item.Icon,
			OrderNum:      item.OrderNum,
			ParentID:      item.ParentID,
			MenuLevel:     item.MenuLevel,
			ShowInSidebar: item.ShowInSidebar,
			IsActive:      item.IsActive,
			Description:   item.Description,
		})
	}
	shared.RespondOK(c, menuResponses)
}

func (h *Handler) CreateMenu(c *gin.Context) {
	var item accountentities.Menu
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	created, err := h.menuService.CreateMenu(item)
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	c.JSON(http.StatusCreated, created)
}

func (h *Handler) UpdateMenu(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondError(c, http.StatusBadRequest, "invalid menu id")
		return
	}

	var item accountentities.Menu
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	updated, err := h.menuService.UpdateMenu(uint(id), item)
	if err != nil {
		status := http.StatusInternalServerError
		if errors.Is(err, gorm.ErrRecordNotFound) {
			status = http.StatusNotFound
		}
		shared.RespondError(c, status, err.Error())
		return
	}
	c.JSON(http.StatusOK, updated)
}

func (h *Handler) DeleteMenu(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondError(c, http.StatusBadRequest, "invalid menu id")
		return
	}
	if err := h.menuService.DeleteMenu(uint(id)); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Menu deleted successfully")
}

func (h *Handler) GetMyMenus(c *gin.Context) {
	accUser, ok := currentAccUser(c)
	if !ok {
		shared.RespondUnauthorized(c, "unauthorized")
		return
	}

	// Bypass for Admin: Return all active menus with full permissions
	status, _ := c.Get("status")
	if status == "Admin" {
		menus, err := h.menuService.ListMenus()
		if err != nil {
			shared.RespondInternalError(c, err)
			return
		}

		var menuResponses []authdto.MenuResponse
		for _, item := range menus {
			menuResponses = append(menuResponses, authdto.MenuResponse{
				ID:            item.ID,
				Name:          item.Name,
				Code:          item.Code,
				Path:          item.Path,
				Icon:          item.Icon,
				OrderNum:      item.OrderNum,
				ParentID:      item.ParentID,
				MenuLevel:     item.MenuLevel,
				ShowInSidebar: item.ShowInSidebar,
				IsActive:      item.IsActive,
				Description:   item.Description,
				Permissions: map[string]bool{
					"view":   true,
					"create": true,
					"update": true,
					"cancel": true,
					"export": true,
					"print":  true,
				},
			})
		}
		shared.RespondOK(c, menuResponses)
		return
	}

	userMenus, err := h.menuService.GetMyMenus(accUser)
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	var menuResponses []authdto.MenuResponse
	for _, userMenu := range userMenus {
		if userMenu.Menu == nil {
			continue
		}

		menuResponses = append(menuResponses, authdto.MenuResponse{
			ID:            userMenu.Menu.ID,
			Name:          userMenu.Menu.Name,
			Code:          userMenu.Menu.Code,
			Path:          userMenu.Menu.Path,
			Icon:          userMenu.Menu.Icon,
			OrderNum:      userMenu.Menu.OrderNum,
			ParentID:      userMenu.Menu.ParentID,
			MenuLevel:     userMenu.Menu.MenuLevel,
			ShowInSidebar: userMenu.Menu.ShowInSidebar,
			IsActive:      userMenu.Menu.IsActive,
			Description:   userMenu.Menu.Description,
			Permissions: map[string]bool{
				"view":   userMenu.CanView,
				"create": userMenu.CanCreate,
				"update": userMenu.CanUpdate,
				"cancel": userMenu.CanCancel,
				"export": userMenu.CanExport,
				"print":  userMenu.CanPrint,
			},
		})
	}
	shared.RespondOK(c, menuResponses)
}

func (h *Handler) CheckMyMenuAccess(c *gin.Context) {
	accUser, ok := currentAccUser(c)
	if !ok {
		shared.RespondUnauthorized(c, "unauthorized")
		return
	}

	// Bypass for Admin
	status, _ := c.Get("status")
	if status == "Admin" {
		c.JSON(http.StatusOK, gin.H{"has_access": true})
		return
	}

	menuCode := c.Param("code")
	action := c.Query("action")
	hasAccess, err := h.menuService.HasAccess(accUser, menuCode, action)
	if err != nil {
		status := http.StatusInternalServerError
		if errors.Is(err, menuservice.ErrInvalidPermissionAction) {
			status = http.StatusBadRequest
		}
		shared.RespondError(c, status, err.Error())
		return
	}
	c.JSON(http.StatusOK, gin.H{"has_access": hasAccess})
}

func (h *Handler) CheckPermissionAdminAccess(c *gin.Context) {
	accUser, ok := currentAccUser(c)
	if !ok {
		shared.RespondUnauthorized(c, "unauthorized")
		return
	}

	// Bypass for Admin
	status, _ := c.Get("status")
	if status == "Admin" {
		c.JSON(http.StatusOK, gin.H{"has_access": true})
		return
	}

	hasAccess, err := h.menuService.CanManagePermissions(accUser)
	if err != nil {
		shared.RespondError(c, http.StatusInternalServerError, "failed to verify permission access")
		return
	}

	c.JSON(http.StatusOK, gin.H{"has_access": hasAccess})
}

func (h *Handler) GetAllAccounts(c *gin.Context) {
	accounts, err := h.menuService.ListAccountsWithPermissions()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	c.JSON(http.StatusOK, accounts)
}

func (h *Handler) GetAccountPermissions(c *gin.Context) {
	accUser := c.Param("accUser")
	accountPermissions, err := h.menuService.GetAccountPermissions(accUser)
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	var permissions []authdto.AccountPermissionResponse
	for _, accountPermission := range accountPermissions {
		if accountPermission.Menu == nil {
			continue
		}

		permissions = append(permissions, authdto.AccountPermissionResponse{
			MenuID:    accountPermission.MenuID,
			MenuCode:  accountPermission.Menu.Code,
			MenuName:  accountPermission.Menu.Name,
			CanView:   accountPermission.CanView,
			CanCreate: accountPermission.CanCreate,
			CanUpdate: accountPermission.CanUpdate,
			CanCancel: accountPermission.CanCancel,
			CanExport: accountPermission.CanExport,
			CanPrint:  accountPermission.CanPrint,
		})
	}
	shared.RespondOK(c, permissions)
}

func (h *Handler) SetAccountPermissions(c *gin.Context) {
	var req authdto.SetAccountPermissionsRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	accUser := req.AccUser
	if accUser == "" {
		accUser = req.Username
	}
	if accUser == "" {
		shared.RespondError(c, http.StatusBadRequest, "acc_user is required")
		return
	}
	inputs := make([]menuservice.AccPermissionInput, 0, len(req.Permissions))
	for _, perm := range req.Permissions {
		inputs = append(inputs, menuservice.AccPermissionInput{
			MenuID:    perm.MenuID,
			CanView:   perm.CanView,
			CanCreate: perm.CanCreate,
			CanUpdate: perm.CanUpdate,
			CanCancel: perm.CanCancel,
			CanExport: perm.CanExport,
			CanPrint:  perm.CanPrint,
		})
	}
	if err := h.menuService.SetAccPermissions(accUser, inputs); err != nil {
		status := http.StatusInternalServerError
		if errors.Is(err, gorm.ErrRecordNotFound) {
			status = http.StatusBadRequest
		}
		shared.RespondError(c, status, err.Error())
		return
	}
	shared.RespondSuccess(c, "Permissions updated successfully")
}

func (h *Handler) SeedDefaultData(c *gin.Context) {
	accUser, ok := currentAccUser(c)
	if !ok {
		shared.RespondUnauthorized(c, "unauthorized")
		return
	}
	totalMenus, err := h.menuService.SeedDefaultData(accUser)
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Default menus and permissions seeded successfully", "total_menus": totalMenus})
}


