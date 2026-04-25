package menuservice

import (
	"errors"
	"strings"

	accountentities "sunshine/entities/accounts"
	menurepo "sunshine/repositories/menu"

	"gorm.io/gorm"
)

const permissionAdminMenuCode = "permissions"

type MenuService struct {
	menuRepo *menurepo.MenuRepository
}

type AccPermissionInput struct {
	MenuID    uint
	CanView   bool
	CanCreate bool
	CanUpdate bool
	CanCancel bool
	CanExport bool
	CanPrint  bool
}

var ErrInvalidPermissionAction = errors.New("invalid permission action")

func NewMenuService(menuRepo *menurepo.MenuRepository) *MenuService {
	return &MenuService{menuRepo: menuRepo}
}

func (s *MenuService) ListMenus() ([]accountentities.Menu, error) {
	return s.menuRepo.ListActiveMenus()
}

func (s *MenuService) CreateMenu(menu accountentities.Menu) (*accountentities.Menu, error) {
	menu.Code = strings.TrimSpace(menu.Code)
	menu.Name = strings.TrimSpace(menu.Name)
	if menu.IsActive == false {
		menu.IsActive = true
	}
	if err := s.menuRepo.CreateMenu(&menu); err != nil {
		return nil, err
	}
	return &menu, nil
}

func (s *MenuService) UpdateMenu(id uint, updates accountentities.Menu) (*accountentities.Menu, error) {
	existing, err := s.menuRepo.FindMenuByID(id)
	if err != nil {
		return nil, err
	}

	existing.Name = strings.TrimSpace(updates.Name)
	existing.Code = strings.TrimSpace(updates.Code)
	existing.Path = strings.TrimSpace(updates.Path)
	existing.Icon = strings.TrimSpace(updates.Icon)
	existing.ParentID = updates.ParentID
	existing.MenuLevel = updates.MenuLevel
	existing.OrderNum = updates.OrderNum
	existing.ShowInNavbar = updates.ShowInNavbar
	existing.Description = strings.TrimSpace(updates.Description)
	existing.IsActive = updates.IsActive

	if err := s.menuRepo.UpdateMenu(existing); err != nil {
		return nil, err
	}

	return existing, nil
}

func (s *MenuService) DeleteMenu(id uint) error {
	return s.menuRepo.SoftDeleteMenu(id)
}

func (s *MenuService) GetMyMenus(accUser string) ([]accountentities.UserMenu, error) {
	return s.menuRepo.ListVisibleAccountMenus(accUser)
}

func (s *MenuService) GetAccountPermissions(accUser string) ([]accountentities.UserMenu, error) {
	return s.menuRepo.ListAccountPermissions(accUser)
}

func (s *MenuService) ListAccountsWithPermissions() ([]string, error) {
	return s.menuRepo.ListUsersWithPermissions()
}

func (s *MenuService) HasAccess(accUser, menuCode, action string) (bool, error) {
	permission, err := s.menuRepo.GetAccountPermissionByMenuCode(accUser, strings.TrimSpace(menuCode))
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return false, nil
		}
		return false, err
	}

	switch normalizePermissionAction(action) {
	case "view":
		return permission.CanView, nil
	case "create":
		return permission.CanCreate, nil
	case "update":
		return permission.CanUpdate, nil
	case "cancel":
		return permission.CanCancel, nil
	case "export":
		return permission.CanExport, nil
	case "print":
		return permission.CanPrint, nil
	default:
		return false, ErrInvalidPermissionAction
	}
}

func (s *MenuService) CanManagePermissions(accUser string) (bool, error) {
	permission, err := s.menuRepo.GetAccountPermissionByMenuCode(accUser, permissionAdminMenuCode)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return false, nil
		}
		return false, err
	}

	return permission.CanView && (permission.CanCreate || permission.CanUpdate), nil
}

func (s *MenuService) SetAccPermissions(accUser string, permissions []AccPermissionInput) error {
	menus, err := s.menuRepo.ListActiveMenus()
	if err != nil {
		return err
	}

	validMenuIDs := make(map[uint]struct{}, len(menus))
	for _, menu := range menus {
		validMenuIDs[menu.ID] = struct{}{}
	}

	accountPermissions := make([]accountentities.UserMenu, 0, len(permissions))
	processedMenuIDs := make(map[uint]bool)

	for _, permission := range permissions {
		if _, exists := validMenuIDs[permission.MenuID]; !exists {
			return gorm.ErrRecordNotFound
		}

		// ข้ามรายการที่มี MenuID ซ้ำกันใน Request เดียวกัน
		if processedMenuIDs[permission.MenuID] {
			continue
		}
		processedMenuIDs[permission.MenuID] = true

		accountPermissions = append(accountPermissions, accountentities.UserMenu{
			AccUser:   accUser,
			MenuID:    permission.MenuID,
			CanView:   permission.CanView,
			CanCreate: permission.CanCreate,
			CanUpdate: permission.CanUpdate,
			CanCancel: permission.CanCancel,
			CanExport: permission.CanExport,
			CanPrint:  permission.CanPrint,
			IsActive:  true,
		})
	}

	return s.menuRepo.ReplaceAccountPermissions(accUser, accountPermissions)
}

func (s *MenuService) SeedDefaultData(accUser string) (int, error) {
	// ดึง menus ทั้งหมดจาก database แทนการ seed จาก code
	menus, err := s.menuRepo.ListActiveMenus()
	if err != nil {
		return 0, err
	}

	// เช็คว่า user นี้มี permissions อยู่แล้วหรือยัง
	existingPerms, err := s.menuRepo.ListAccountPermissions(accUser)
	if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
		return 0, err
	}

	// ถ้ามี permissions อยู่แล้ว ไม่ต้อง seed ใหม่
	if len(existingPerms) > 0 {
		return len(existingPerms), nil
	}

	// ถ้ายังไม่มี permissions เลย ให้เพิ่มสิทธิ์ทุกเมนูให้ user (admin)
	permissions := make([]accountentities.UserMenu, 0, len(menus))
	for _, menu := range menus {
		permissions = append(permissions, accountentities.UserMenu{
			AccUser:   accUser,
			MenuID:    menu.ID,
			CanView:   true,
			CanCreate: true,
			CanUpdate: true,
			CanCancel: true,
			CanExport: true,
			CanPrint:  true,
			IsActive:  true,
		})
	}

	if err := s.menuRepo.ReplaceAccountPermissions(accUser, permissions); err != nil {
		return 0, err
	}

	return len(menus), nil
}

func normalizePermissionAction(action string) string {
	normalized := strings.ToLower(strings.TrimSpace(action))
	if normalized == "" {
		return "view"
	}
	return normalized
}
