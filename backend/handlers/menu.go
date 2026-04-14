package handlers

import (
	"net/http"
	"strings"
	"sunshine/entities"
	accountentities "sunshine/entities/accounts"
	"sunshine/repositories"

	"github.com/gin-gonic/gin"
)

// MenuHandler จัดการ API สำหรับเมนู/สิทธิ์
type MenuHandler struct {
	repo *repositories.MenuRepository
}

func NewMenuHandler() *MenuHandler {
	return &MenuHandler{repo: repositories.NewMenuRepository()}
}

// GetMyMenus ดึงเมนูที่ user ปัจจุบันเข้าถึงได้
func (h *MenuHandler) GetMyMenus(c *gin.Context) {
	userIDRaw, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}

	menus, err := h.repo.GetMenusByUserID(userIDRaw.(int))
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to load menus"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"menus": menus,
		"total": len(menus),
	})
}

// CheckMyMenuAccess เช็กสิทธิ์เมนูของ user ปัจจุบันตาม menu code
func (h *MenuHandler) CheckMyMenuAccess(c *gin.Context) {
	userIDRaw, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}

	menuCode := strings.TrimSpace(c.Param("code"))
	if menuCode == "" {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: "menu code is required"})
		return
	}

	ok, err := h.repo.HasMenuAccess(userIDRaw.(int), menuCode)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to check menu access"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"menu_code": menuCode,
		"allowed":   ok,
	})
}

// UpsertMenuPermission เพิ่มหรือแก้ไขสิทธิ์เมนูของผู้ใช้
func (h *MenuHandler) UpsertMenuPermission(c *gin.Context) {
	var req accountentities.UpsertMenuPermissionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
		return
	}

	rec, err := h.repo.UpsertMenuPermission(req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to upsert menu permission"})
		return
	}

	c.JSON(http.StatusOK, rec)
}

// SeedDefaultMenus เพิ่มเมนูเริ่มต้นให้ผู้ใช้ปัจจุบัน
func (h *MenuHandler) SeedDefaultMenus(c *gin.Context) {
	userIDRaw, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}
	userID := userIDRaw.(int)

	// เมนูเริ่มต้น
	defaultMenus := []accountentities.UpsertMenuPermissionRequest{
		{UserID: userID, MenuCode: "products", MenuName: "สินค้า", CanView: true, CanCreate: true, CanUpdate: true, CanDelete: false},
		{UserID: userID, MenuCode: "motorcycles", MenuName: "มอเตอร์ไซค์", CanView: true, CanCreate: true, CanUpdate: true, CanDelete: false},
		{UserID: userID, MenuCode: "insurance", MenuName: "ประกันภัย", CanView: true, CanCreate: true, CanUpdate: false, CanDelete: false},
		{UserID: userID, MenuCode: "about", MenuName: "เกี่ยวกับ", CanView: true, CanCreate: false, CanUpdate: false, CanDelete: false},
	}

	var created []accountentities.MenuPermission
	for _, menu := range defaultMenus {
		rec, err := h.repo.UpsertMenuPermission(menu)
		if err != nil {
			c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to create menu: " + menu.MenuCode})
			return
		}
		created = append(created, *rec)
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "default menus created successfully",
		"menus":   created,
		"total":   len(created),
	})
}
