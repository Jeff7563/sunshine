package account

import (
	"errors"
	"net/http"
	"strconv"
	accountentities "sunshine/entities/accounts"
	accountrepo "sunshine/repositories/account"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
)

type RoleHandler struct {
	repo *accountrepo.RoleRepository
}

func NewRoleHandler() *RoleHandler {
	return &RoleHandler{repo: accountrepo.NewRoleRepository()}
}

// GetAllRoles ดึงรายการบทบาททั้งหมดส่งกลับเป็น JSON
func (h *RoleHandler) GetAllRoles(c *gin.Context) {
	roles, err := h.repo.FindAll()
	if err != nil {
		shared.RespondError(c, http.StatusInternalServerError, "failed to fetch roles")
		return
	}
	shared.RespondOK(c, roles)
}

// GetRoleByID ดึงข้อมูลบทบาทเดียวตาม ID ที่ระบุใน URL
func (h *RoleHandler) GetRoleByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	role, err := h.repo.FindByID(uint(id))
	if err != nil {
		shared.RespondNotFound(c, "role not found")
		return
	}
	shared.RespondOK(c, role)
}

// CreateRole รับ JSON ข้อมูลบทบาทใหม่และบันทึกลงฐานข้อมูล
func (h *RoleHandler) CreateRole(c *gin.Context) {
	var role accountentities.Role
	if err := c.ShouldBindJSON(&role); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.Create(&role); err != nil {
		shared.RespondError(c, http.StatusInternalServerError, "failed to create role")
		return
	}
	shared.RespondCreated(c, role)
}

// UpdateRole แก้ไขข้อมูลบทบาทเดิมตาม ID ที่ระบุ
func (h *RoleHandler) UpdateRole(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var updates accountentities.Role
	if err := c.ShouldBindJSON(&updates); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	role, err := h.repo.FindByID(uint(id))
	if err != nil {
		shared.RespondNotFound(c, "role not found")
		return
	}

	// อัปเดตฟิลด์ที่อนุญาต
	role.Name = updates.Name
	role.Code = updates.Code
	role.Description = updates.Description
	role.IsActive = updates.IsActive

	if err := h.repo.Update(role); err != nil {
		shared.RespondError(c, http.StatusInternalServerError, "failed to update role")
		return
	}
	shared.RespondOK(c, role)
}

// DeleteRole ลบบทบาท (Soft Delete) ตาม ID
func (h *RoleHandler) DeleteRole(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.Delete(uint(id)); err != nil {
		shared.RespondError(c, http.StatusInternalServerError, "failed to delete role")
		return
	}
	shared.RespondSuccess(c, "role deleted")
}
