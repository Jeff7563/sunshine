package repositories

import (
	"sunshine/database"
	entities "sunshine/entities/accounts"
	"time"
)

// RBACRepository จัดการ RBAC (Role-Based Access Control)
type RBACRepository struct{}

// NewRBACRepository สร้าง RBACRepository ใหม่
func NewRBACRepository() *RBACRepository {
	return &RBACRepository{}
}

// ==================== Menu Management ====================

// GetAllMenus ดึงเมนูทั้งหมด (เรียงตาม order_num)
func (r *RBACRepository) GetAllMenus() ([]entities.Menu, error) {
	var menus []entities.Menu
	err := database.PG.Where("is_active = ?", true).Order("parent_id, order_num").Find(&menus).Error
	return menus, err
}

// GetMenuByID ดึงเมนูจาก ID
func (r *RBACRepository) GetMenuByID(id uint) (*entities.Menu, error) {
	var menu entities.Menu
	err := database.PG.First(&menu, id).Error
	return &menu, err
}

// GetMenuByCode ดึงเมนูจาก code
func (r *RBACRepository) GetMenuByCode(code string) (*entities.Menu, error) {
	var menu entities.Menu
	err := database.PG.Where("code = ?", code).First(&menu).Error
	return &menu, err
}

// CreateMenu สร้างเมนูใหม่
func (r *RBACRepository) CreateMenu(menu *entities.Menu) error {
	return database.PG.Create(menu).Error
}

// UpdateMenu อัพเดทเมนู
func (r *RBACRepository) UpdateMenu(menu *entities.Menu) error {
	return database.PG.Save(menu).Error
}

// DeleteMenu ลบเมนู
func (r *RBACRepository) DeleteMenu(id uint) error {
	return database.PG.Delete(&entities.Menu{}, id).Error
}

// ==================== Role Management ====================

// GetAllRoles ดึง roles ทั้งหมด
func (r *RBACRepository) GetAllRoles() ([]entities.Role, error) {
	var roles []entities.Role
	err := database.PG.Where("is_active = ?", true).Order("level DESC").Find(&roles).Error
	return roles, err
}

// GetRoleByID ดึง role จาก ID
func (r *RBACRepository) GetRoleByID(id uint) (*entities.Role, error) {
	var role entities.Role
	err := database.PG.First(&role, id).Error
	return &role, err
}

// GetRoleByCode ดึง role จาก code
func (r *RBACRepository) GetRoleByCode(code string) (*entities.Role, error) {
	var role entities.Role
	err := database.PG.Where("code = ?", code).First(&role).Error
	return &role, err
}

// CreateRole สร้าง role ใหม่
func (r *RBACRepository) CreateRole(role *entities.Role) error {
	return database.PG.Create(role).Error
}

// UpdateRole อัพเดท role
func (r *RBACRepository) UpdateRole(role *entities.Role) error {
	return database.PG.Save(role).Error
}

// DeleteRole ลบ role
func (r *RBACRepository) DeleteRole(id uint) error {
	return database.PG.Delete(&entities.Role{}, id).Error
}

// ==================== User Roles Management ====================

// GetUserRoles ดึง roles ของ user คนหนึ่ง (active และยังไม่หมดอายุ)
func (r *RBACRepository) GetUserRoles(accUser string) ([]entities.UserRole, error) {
	var userRoles []entities.UserRole
	now := time.Now()
	err := database.PG.
		Preload("Role").
		Where("acc_user = ? AND is_active = ?", accUser, true).
		Where("expires_at IS NULL OR expires_at > ?", now).
		Find(&userRoles).Error
	return userRoles, err
}

// AssignRoleToUser กำหนด role ให้ user
func (r *RBACRepository) AssignRoleToUser(accUser string, roleID uint, expiresAt *time.Time) error {
	userRole := &entities.UserRole{
		AccUser:   accUser,
		RoleID:    roleID,
		ExpiresAt: expiresAt,
		IsActive:  true,
	}
	return database.PG.Create(userRole).Error
}

// RemoveRoleFromUser ลบ role ออกจาก user
func (r *RBACRepository) RemoveRoleFromUser(accUser string, roleID uint) error {
	return database.PG.Where("acc_user = ? AND role_id = ?", accUser, roleID).
		Delete(&entities.UserRole{}).Error
}

// ==================== Role Permissions Management ====================

// GetRolePermissions ดึงสิทธิ์ทั้งหมดของ role หนึ่ง
func (r *RBACRepository) GetRolePermissions(roleID uint) ([]entities.RolePermission, error) {
	var permissions []entities.RolePermission
	err := database.PG.
		Preload("Menu").
		Where("role_id = ?", roleID).
		Find(&permissions).Error
	return permissions, err
}

// SetRolePermission ตั้งค่าสิทธิ์ของ role ต่อเมนูหนึ่ง
func (r *RBACRepository) SetRolePermission(perm *entities.RolePermission) error {
	// ใช้ Upsert pattern
	var existing entities.RolePermission
	err := database.PG.Where("role_id = ? AND menu_id = ?", perm.RoleID, perm.MenuID).
		First(&existing).Error

	if err != nil {
		// ไม่มีข้อมูล → สร้างใหม่
		return database.PG.Create(perm).Error
	}

	// มีข้อมูลแล้ว → อัพเดท
	perm.ID = existing.ID
	return database.PG.Save(perm).Error
}

// DeleteRolePermission ลบสิทธิ์ของ role ต่อเมนูหนึ่ง
func (r *RBACRepository) DeleteRolePermission(roleID, menuID uint) error {
	return database.PG.Where("role_id = ? AND menu_id = ?", roleID, menuID).
		Delete(&entities.RolePermission{}).Error
}

// ==================== Menu Permissions (Override) Management ====================

// GetUserMenuPermissions ดึง override permissions ของ user คนหนึ่ง
func (r *RBACRepository) GetUserMenuPermissions(accUser string) ([]entities.MenuPermission, error) {
	var permissions []entities.MenuPermission
	err := database.PG.
		Preload("Menu").
		Where("acc_user = ?", accUser).
		Find(&permissions).Error
	return permissions, err
}

// SetUserMenuPermission ตั้งค่า override permission สำหรับ user คนหนึ่ง
func (r *RBACRepository) SetUserMenuPermission(perm *entities.MenuPermission) error {
	// ใช้ Upsert pattern
	var existing entities.MenuPermission
	err := database.PG.Where("acc_user = ? AND menu_id = ?", perm.AccUser, perm.MenuID).
		First(&existing).Error

	if err != nil {
		// ไม่มีข้อมูล → สร้างใหม่
		return database.PG.Create(perm).Error
	}

	// มีข้อมูลแล้ว → อัพเดท
	perm.ID = existing.ID
	return database.PG.Save(perm).Error
}

// DeleteUserMenuPermission ลบ override permission
func (r *RBACRepository) DeleteUserMenuPermission(accUser string, menuID uint) error {
	return database.PG.Where("acc_user = ? AND menu_id = ?", accUser, menuID).
		Delete(&entities.MenuPermission{}).Error
}

// ==================== Permission Checking (Core Logic) ====================

// GetUserMenusWithPermissions ดึงเมนูทั้งหมดที่ user สามารถเข้าถึงได้ พร้อมสิทธิ์
// Logic: ดูจาก user_roles → role_permissions → override ด้วย menu_permissions (ถ้ามี)
func (r *RBACRepository) GetUserMenusWithPermissions(accUser string) ([]MenuWithPermission, error) {
	// 1. ดึง roles ของ user
	userRoles, err := r.GetUserRoles(accUser)
	if err != nil {
		return nil, err
	}

	if len(userRoles) == 0 {
		return []MenuWithPermission{}, nil
	}

	// 2. รวม roleIDs
	roleIDs := make([]uint, len(userRoles))
	for i, ur := range userRoles {
		roleIDs[i] = ur.RoleID
	}

	// 3. ดึง role_permissions ทั้งหมดของ roles เหล่านี้
	var rolePerms []entities.RolePermission
	err = database.PG.
		Preload("Menu").
		Where("role_id IN ?", roleIDs).
		Find(&rolePerms).Error
	if err != nil {
		return nil, err
	}

	// 4. ดึง menu_permissions (override) ของ user
	userPerms, err := r.GetUserMenuPermissions(accUser)
	if err != nil {
		return nil, err
	}

	// 5. สร้าง map สำหรับ override
	overrideMap := make(map[uint]*entities.MenuPermission)
	for i := range userPerms {
		overrideMap[userPerms[i].MenuID] = &userPerms[i]
	}

	// 6. Merge permissions (role + override)
	menuPermMap := make(map[uint]*MenuWithPermission)

	for _, rp := range rolePerms {
		if rp.Menu.ID == 0 || !rp.Menu.IsActive {
			continue
		}

		if existing, ok := menuPermMap[rp.MenuID]; ok {
			// Merge: OR logic (ถ้า role ใดมีสิทธิ์ = ได้)
			existing.CanView = existing.CanView || rp.CanView
			existing.CanCreate = existing.CanCreate || rp.CanCreate
			existing.CanUpdate = existing.CanUpdate || rp.CanUpdate
			existing.CanDelete = existing.CanDelete || rp.CanDelete
			existing.CanExport = existing.CanExport || rp.CanExport
			existing.CanPrint = existing.CanPrint || rp.CanPrint
			existing.CanApprove = existing.CanApprove || rp.CanApprove
		} else {
			menuPermMap[rp.MenuID] = &MenuWithPermission{
				MenuID:     rp.Menu.ID,
				MenuCode:   rp.Menu.Code,
				MenuName:   rp.Menu.Name,
				MenuPath:   rp.Menu.Path,
				MenuIcon:   rp.Menu.Icon,
				ParentID:   rp.Menu.ParentID,
				OrderNum:   rp.Menu.OrderNum,
				CanView:    rp.CanView,
				CanCreate:  rp.CanCreate,
				CanUpdate:  rp.CanUpdate,
				CanDelete:  rp.CanDelete,
				CanExport:  rp.CanExport,
				CanPrint:   rp.CanPrint,
				CanApprove: rp.CanApprove,
			}
		}
	}

	// 7. Apply override permissions
	for menuID, override := range overrideMap {
		if existing, ok := menuPermMap[menuID]; ok {
			// Override แทนที่
			existing.CanView = override.CanView
			existing.CanCreate = override.CanCreate
			existing.CanUpdate = override.CanUpdate
			existing.CanDelete = override.CanDelete
			existing.CanExport = override.CanExport
			existing.CanPrint = override.CanPrint
			existing.CanApprove = override.CanApprove
			existing.IsOverride = true
		} else if override.Menu.ID != 0 && override.Menu.IsActive {
			// สร้างใหม่จาก override (กรณี role ไม่มีสิทธิ์ แต่ user ได้รับเพิ่ม)
			menuPermMap[menuID] = &MenuWithPermission{
				MenuID:     override.Menu.ID,
				MenuCode:   override.Menu.Code,
				MenuName:   override.Menu.Name,
				MenuPath:   override.Menu.Path,
				MenuIcon:   override.Menu.Icon,
				ParentID:   override.Menu.ParentID,
				OrderNum:   override.Menu.OrderNum,
				CanView:    override.CanView,
				CanCreate:  override.CanCreate,
				CanUpdate:  override.CanUpdate,
				CanDelete:  override.CanDelete,
				CanExport:  override.CanExport,
				CanPrint:   override.CanPrint,
				CanApprove: override.CanApprove,
				IsOverride: true,
			}
		}
	}

	// 8. แปลง map เป็น slice และ filter เฉพาะที่ can_view = true
	result := []MenuWithPermission{}
	for _, mp := range menuPermMap {
		if mp.CanView {
			result = append(result, *mp)
		}
	}

	return result, nil
}

// CheckUserPermission ตรวจสอบว่า user มีสิทธิ์เฉพาะอย่างบนเมนูหนึ่งหรือไม่
func (r *RBACRepository) CheckUserPermission(accUser, menuCode, action string) (bool, error) {
	menus, err := r.GetUserMenusWithPermissions(accUser)
	if err != nil {
		return false, err
	}

	for _, m := range menus {
		if m.MenuCode == menuCode {
			switch action {
			case "view":
				return m.CanView, nil
			case "create":
				return m.CanCreate, nil
			case "update":
				return m.CanUpdate, nil
			case "delete":
				return m.CanDelete, nil
			case "export":
				return m.CanExport, nil
			case "print":
				return m.CanPrint, nil
			case "approve":
				return m.CanApprove, nil
			}
		}
	}

	return false, nil
}

// MenuWithPermission โครงสร้างสำหรับเมนูพร้อมสิทธิ์
type MenuWithPermission struct {
	MenuID     uint   `json:"menu_id"`
	MenuCode   string `json:"menu_code"`
	MenuName   string `json:"menu_name"`
	MenuPath   string `json:"menu_path"`
	MenuIcon   string `json:"menu_icon"`
	ParentID   *uint  `json:"parent_id"`
	OrderNum   int    `json:"order_num"`
	CanView    bool   `json:"can_view"`
	CanCreate  bool   `json:"can_create"`
	CanUpdate  bool   `json:"can_update"`
	CanDelete  bool   `json:"can_delete"`
	CanExport  bool   `json:"can_export"`
	CanPrint   bool   `json:"can_print"`
	CanApprove bool   `json:"can_approve"`
	IsOverride bool   `json:"is_override"`
}
