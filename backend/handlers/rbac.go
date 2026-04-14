package handlers

import (
	"net/http"
	"strconv"
	"sunshine/entities"
	accountentities "sunshine/entities/accounts"
	"sunshine/repositories"
	"time"

	"github.com/gin-gonic/gin"
)

// RBACHandler จัดการ API สำหรับ RBAC (Roles, Permissions, User Roles)
type RBACHandler struct {
	repo *repositories.RBACRepository
}

func NewRBACHandler() *RBACHandler {
	return &RBACHandler{repo: repositories.NewRBACRepository()}
}

// ==================== Menu Management ====================

// GetAllMenus ดึงเมนูทั้งหมด
func (h *RBACHandler) GetAllMenus(c *gin.Context) {
	menus, err := h.repo.GetAllMenus()
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to load menus"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"menus": menus,
		"total": len(menus),
	})
}

// CreateMenu สร้างเมนูใหม่
func (h *RBACHandler) CreateMenu(c *gin.Context) {
	var menu accountentities.Menu
	if err := c.ShouldBindJSON(&menu); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
		return
	}

	if err := h.repo.CreateMenu(&menu); err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to create menu"})
		return
	}

	c.JSON(http.StatusCreated, menu)
}

// UpdateMenu อัพเดทเมนู
func (h *RBACHandler) UpdateMenu(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))

	var menu accountentities.Menu
	if err := c.ShouldBindJSON(&menu); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
		return
	}

	menu.ID = uint(id)
	if err := h.repo.UpdateMenu(&menu); err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to update menu"})
		return
	}

	c.JSON(http.StatusOK, menu)
}

// DeleteMenu ลบเมนู
func (h *RBACHandler) DeleteMenu(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))

	if err := h.repo.DeleteMenu(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to delete menu"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "menu deleted successfully"})
}

// ==================== Role Management ====================

// GetAllRoles ดึง roles ทั้งหมด
func (h *RBACHandler) GetAllRoles(c *gin.Context) {
	roles, err := h.repo.GetAllRoles()
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to load roles"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"roles": roles,
		"total": len(roles),
	})
}

// CreateRole สร้าง role ใหม่
func (h *RBACHandler) CreateRole(c *gin.Context) {
	var role accountentities.Role
	if err := c.ShouldBindJSON(&role); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
		return
	}

	if err := h.repo.CreateRole(&role); err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to create role"})
		return
	}

	c.JSON(http.StatusCreated, role)
}

// UpdateRole อัพเดท role
func (h *RBACHandler) UpdateRole(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))

	var role accountentities.Role
	if err := c.ShouldBindJSON(&role); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
		return
	}

	role.ID = uint(id)
	if err := h.repo.UpdateRole(&role); err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to update role"})
		return
	}

	c.JSON(http.StatusOK, role)
}

// DeleteRole ลบ role
func (h *RBACHandler) DeleteRole(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))

	if err := h.repo.DeleteRole(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to delete role"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "role deleted successfully"})
}

// ==================== User Roles Management ====================

// AssignRoleToUserRequest request สำหรับกำหนด role ให้ user
type AssignRoleToUserRequest struct {
	AccUser   string     `json:"acc_user" binding:"required"`
	RoleID    uint       `json:"role_id" binding:"required"`
	ExpiresAt *time.Time `json:"expires_at"`
}

// AssignRoleToUser กำหนด role ให้ user
func (h *RBACHandler) AssignRoleToUser(c *gin.Context) {
	var req AssignRoleToUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
		return
	}

	if err := h.repo.AssignRoleToUser(req.AccUser, req.RoleID, req.ExpiresAt); err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to assign role"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "role assigned successfully"})
}

// GetUserRoles ดึง roles ของ user
func (h *RBACHandler) GetUserRoles(c *gin.Context) {
	accUser := c.Param("username")

	userRoles, err := h.repo.GetUserRoles(accUser)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to load user roles"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"user_roles": userRoles,
		"total":      len(userRoles),
	})
}

// RemoveRoleFromUser ลบ role ออกจาก user
func (h *RBACHandler) RemoveRoleFromUser(c *gin.Context) {
	accUser := c.Param("username")
	roleID, _ := strconv.Atoi(c.Param("roleId"))

	if err := h.repo.RemoveRoleFromUser(accUser, uint(roleID)); err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to remove role"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "role removed successfully"})
}

// ==================== Role Permissions Management ====================

// SetRolePermissionRequest request สำหรับตั้งค่าสิทธิ์ของ role
type SetRolePermissionRequest struct {
	RoleID     uint `json:"role_id" binding:"required"`
	MenuID     uint `json:"menu_id" binding:"required"`
	CanView    bool `json:"can_view"`
	CanCreate  bool `json:"can_create"`
	CanUpdate  bool `json:"can_update"`
	CanDelete  bool `json:"can_delete"`
	CanExport  bool `json:"can_export"`
	CanPrint   bool `json:"can_print"`
	CanApprove bool `json:"can_approve"`
}

// SetRolePermission ตั้งค่าสิทธิ์ของ role ต่อเมนู
func (h *RBACHandler) SetRolePermission(c *gin.Context) {
	var req SetRolePermissionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
		return
	}

	perm := &accountentities.RolePermission{
		RoleID:     req.RoleID,
		MenuID:     req.MenuID,
		CanView:    req.CanView,
		CanCreate:  req.CanCreate,
		CanUpdate:  req.CanUpdate,
		CanDelete:  req.CanDelete,
		CanExport:  req.CanExport,
		CanPrint:   req.CanPrint,
		CanApprove: req.CanApprove,
	}

	if err := h.repo.SetRolePermission(perm); err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to set permission"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "permission set successfully"})
}

// GetRolePermissions ดึงสิทธิ์ทั้งหมดของ role
func (h *RBACHandler) GetRolePermissions(c *gin.Context) {
	roleID, _ := strconv.Atoi(c.Param("roleId"))

	permissions, err := h.repo.GetRolePermissions(uint(roleID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to load permissions"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"permissions": permissions,
		"total":       len(permissions),
	})
}
