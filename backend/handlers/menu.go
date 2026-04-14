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
	username, exists := c.Get("username") // ดึง username จาก JWT context
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}

	accUser := username.(string)
	// Debug log
	println("📋 GetMyMenus - AccUser:", accUser)

	menus, err := h.repo.GetMenusByUserID(accUser)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to load menus"})
		return
	}

	println("📋 Found menus count:", len(menus))

	c.JSON(http.StatusOK, gin.H{
		"menus": menus,
		"total": len(menus),
	})
}

// CheckMyMenuAccess เช็กสิทธิ์เมนูของ user ปัจจุบันตาม menu code
func (h *MenuHandler) CheckMyMenuAccess(c *gin.Context) {
	username, exists := c.Get("username") // ดึง username จาก JWT context
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}

	menuCode := strings.TrimSpace(c.Param("code"))
	if menuCode == "" {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: "menu code is required"})
		return
	}

	ok, err := h.repo.HasMenuAccess(username.(string), menuCode)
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

// SeedDefaultMenus สร้างเมนูเริ่มต้นและกำหนดสิทธิ์ให้ผู้ใช้ปัจจุบัน
// ใช้สำหรับ testing และ development
func (h *MenuHandler) SeedDefaultMenus(c *gin.Context) {
	username, exists := c.Get("username") // ดึง username จาก JWT context
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}
	accUser := username.(string)

	println("📋 SeedDefaultMenus - AccUser:", accUser)
	println("⚠️  WARNING: ต้องสร้างเมนูใน menus table ก่อน และ assign role ให้ user")
	println("⚠️  API นี้ไม่ทำงานจนกว่าจะรัน migration และ seed data")

	c.JSON(http.StatusOK, gin.H{
		"message": "RBAC system activated. Please run migrations first.",
		"instructions": []string{
			"1. Run migration to create: menus, roles, role_permissions, user_roles tables",
			"2. Insert menus into 'menus' table",
			"3. Create roles in 'roles' table",
			"4. Assign permissions in 'role_permissions' table",
			"5. Assign roles to user in 'user_roles' table",
		},
	})
}
