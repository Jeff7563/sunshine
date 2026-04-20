package services

import (
	"errors"
	"strings"

	accountentities "sunshine/entities/accounts"
	"sunshine/repositories"

	"gorm.io/gorm"
)

const permissionAdminMenuCode = "permissions"

type MenuService struct {
	menuRepo *repositories.MenuRepository
}

type AccPermissionInput struct {
	MenuID     uint
	CanView    bool
	CanCreate  bool
	CanUpdate  bool
	CanDelete  bool
	CanExport  bool
	CanPrint   bool
	CanApprove bool
}

var ErrInvalidPermissionAction = errors.New("invalid permission action")

type defaultMenuDefinition struct {
	Name        string
	Code        string
	Path        string
	Icon        string
	Description string
	ParentCode  string
	OrderNum    int
}

var permissionAdminMenuDefinitions = []defaultMenuDefinition{
	{Name: "Administration", Code: "administration", Path: "/administration", Icon: "Settings", OrderNum: 3},
	{Name: "Permissions", Code: permissionAdminMenuCode, Path: "/permissions", Icon: "Lock", ParentCode: "administration", OrderNum: 2},
}

var defaultSystemMenuDefinitions = []defaultMenuDefinition{
	{Name: "Dashboard", Code: "dashboard", Path: "/", Icon: "Home", OrderNum: 1},
	{Name: "Business", Code: "business", Path: "#", Icon: "Briefcase", OrderNum: 2},
	{Name: "Administration", Code: "administration", Path: "/administration", Icon: "Settings", OrderNum: 3},
	{Name: "Motorcycles", Code: "motorcycles", Path: "/motorcycles", Icon: "Bike", ParentCode: "business", OrderNum: 1},
	{Name: "Stock", Code: "stock", Path: "/stock", Icon: "Boxes", ParentCode: "business", OrderNum: 2},
	{Name: "Products", Code: "products", Path: "/products", Icon: "Package", ParentCode: "business", OrderNum: 3},
	{Name: "Sales", Code: "sales", Path: "/sales", Icon: "ShoppingCart", ParentCode: "business", OrderNum: 4},
	{Name: "Insurance", Code: "insurance", Path: "/insurance", Icon: "Shield", ParentCode: "business", OrderNum: 5},
	{Name: "Accounts", Code: "accounts", Path: "/accounts", Icon: "Users", ParentCode: "administration", OrderNum: 1},
	{Name: "Permissions", Code: permissionAdminMenuCode, Path: "/permissions", Icon: "Lock", ParentCode: "administration", OrderNum: 2},
	{Name: "Settings", Code: "settings", Path: "/settings", Icon: "Settings", ParentCode: "administration", OrderNum: 3},
}

func NewMenuService(menuRepo *repositories.MenuRepository) *MenuService {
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
	existing.OrderNum = updates.OrderNum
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
	case "delete":
		return permission.CanDelete, nil
	case "export":
		return permission.CanExport, nil
	case "print":
		return permission.CanPrint, nil
	case "approve":
		return permission.CanApprove, nil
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
	for _, permission := range permissions {
		if _, exists := validMenuIDs[permission.MenuID]; !exists {
			return gorm.ErrRecordNotFound
		}

		accountPermissions = append(accountPermissions, accountentities.UserMenu{
			AccUser:    accUser,
			MenuID:     permission.MenuID,
			CanView:    permission.CanView,
			CanCreate:  permission.CanCreate,
			CanUpdate:  permission.CanUpdate,
			CanDelete:  permission.CanDelete,
			CanExport:  permission.CanExport,
			CanPrint:   permission.CanPrint,
			CanApprove: permission.CanApprove,
			IsActive:   true,
		})
	}

	return s.menuRepo.ReplaceAccountPermissions(accUser, accountPermissions)
}

func (s *MenuService) EnsurePermissionAdminMenu() error {
	_, err := s.ensureDefinitions(permissionAdminMenuDefinitions)
	return err
}

func (s *MenuService) SeedDefaultData(accUser string) (int, error) {
	menus, err := s.ensureDefinitions(defaultSystemMenuDefinitions)
	if err != nil {
		return 0, err
	}

	permissions := make([]accountentities.UserMenu, 0, len(menus))
	for _, menu := range menus {
		permissions = append(permissions, accountentities.UserMenu{
			AccUser:    accUser,
			MenuID:     menu.ID,
			CanView:    true,
			CanCreate:  true,
			CanUpdate:  true,
			CanDelete:  true,
			CanExport:  true,
			CanPrint:   true,
			CanApprove: true,
			IsActive:   true,
		})
	}

	if err := s.menuRepo.ReplaceAccountPermissions(accUser, permissions); err != nil {
		return 0, err
	}

	return len(menus), nil
}

func (s *MenuService) ensureDefinitions(definitions []defaultMenuDefinition) ([]accountentities.Menu, error) {
	resolvedParentIDs := make(map[string]uint, len(definitions))
	menus := make([]accountentities.Menu, 0, len(definitions))

	for _, definition := range definitions {
		menu := accountentities.Menu{
			Name:        definition.Name,
			Code:        definition.Code,
			Path:        definition.Path,
			Icon:        definition.Icon,
			Description: definition.Description,
			OrderNum:    definition.OrderNum,
			IsActive:    true,
		}

		if definition.ParentCode != "" {
			if parentID, ok := resolvedParentIDs[definition.ParentCode]; ok {
				menu.ParentID = &parentID
			} else {
				parentMenu, err := s.menuRepo.FindMenuByCode(definition.ParentCode)
				if err != nil {
					return nil, err
				}
				menu.ParentID = &parentMenu.ID
			}
		}

		storedMenu, err := s.menuRepo.UpsertMenuByCode(&menu)
		if err != nil {
			return nil, err
		}

		resolvedParentIDs[storedMenu.Code] = storedMenu.ID
		menus = append(menus, *storedMenu)
	}

	return menus, nil
}

func normalizePermissionAction(action string) string {
	normalized := strings.ToLower(strings.TrimSpace(action))
	if normalized == "" {
		return "view"
	}
	return normalized
}
