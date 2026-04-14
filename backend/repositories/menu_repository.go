package repositories

import (
	accountentities "sunshine/entities/accounts"
)

// MenuRepository จัดการข้อมูลสิทธิ์เมนูใน PostgreSQL
// ใช้ RBACRepository ภายใน (wrapper for backward compatibility)
type MenuRepository struct {
	rbac *RBACRepository
}

func NewMenuRepository() *MenuRepository {
	return &MenuRepository{
		rbac: NewRBACRepository(),
	}
}

// GetMenusByUserID ดึงเมนูที่ผู้ใช้มีสิทธิ์เข้าถึง (รับ username)
// ใช้ระบบ RBAC ใหม่
func (r *MenuRepository) GetMenusByUserID(username string) ([]MenuWithPermission, error) {
	return r.rbac.GetUserMenusWithPermissions(username)
}

// HasMenuAccess เช็กว่าผู้ใช้เข้าถึงเมนูนี้ได้หรือไม่
func (r *MenuRepository) HasMenuAccess(username string, menuCode string) (bool, error) {
	return r.rbac.CheckUserPermission(username, menuCode, "view")
}

// UpsertMenuPermission เพิ่มหรืออัปเดตสิทธิ์เมนูของผู้ใช้ (override)
func (r *MenuRepository) UpsertMenuPermission(req accountentities.UpsertMenuPermissionRequest) (*accountentities.MenuPermission, error) {
	perm := &accountentities.MenuPermission{
		AccUser:    req.AccUser,
		MenuID:     req.MenuID,
		CanView:    req.CanView,
		CanCreate:  req.CanCreate,
		CanUpdate:  req.CanUpdate,
		CanDelete:  req.CanDelete,
		CanExport:  req.CanExport,
		CanPrint:   req.CanPrint,
		CanApprove: req.CanApprove,
		IsOverride: true,
	}

	err := r.rbac.SetUserMenuPermission(perm)
	if err != nil {
		return nil, err
	}

	return perm, nil
}
