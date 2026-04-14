package repositories

import (
	"sunshine/database"
	accountentities "sunshine/entities/accounts"
)

type MenuRepository struct{}

func NewMenuRepository() *MenuRepository {
	return &MenuRepository{}
}

func (r *MenuRepository) GetAllMenus() ([]accountentities.Menu, error) {
	var menus []accountentities.Menu
	err := database.PG.Where("is_active = ?", true).Order("order_num ASC").Find(&menus).Error
	return menus, err
}

func (r *MenuRepository) GetMenuByID(id uint) (*accountentities.Menu, error) {
	var menu accountentities.Menu
	err := database.PG.First(&menu, id).Error
	if err != nil {
		return nil, err
	}
	return &menu, nil
}

func (r *MenuRepository) GetMenuByCode(code string) (*accountentities.Menu, error) {
	var menu accountentities.Menu
	err := database.PG.Where("code = ? AND is_active = ?", code, true).First(&menu).Error
	if err != nil {
		return nil, err
	}
	return &menu, nil
}

func (r *MenuRepository) CreateMenu(menu *accountentities.Menu) error {
	return database.PG.Create(menu).Error
}

func (r *MenuRepository) UpdateMenu(menu *accountentities.Menu) error {
	return database.PG.Save(menu).Error
}

func (r *MenuRepository) DeleteMenu(id uint) error {
	return database.PG.Model(&accountentities.Menu{}).Where("id = ?", id).Update("is_active", false).Error
}

func (r *MenuRepository) GetUserMenus(accUser string) ([]accountentities.UserMenu, error) {
	var userMenus []accountentities.UserMenu
	err := database.PG.Preload("Menu").Where("acc_user = ? AND is_active = ? AND can_view = ?", accUser, true, true).Joins("JOIN mn_menus ON mn_menus.id = mn_user_menus.menu_id AND mn_menus.is_active = true").Order("mn_menus.order_num ASC").Find(&userMenus).Error
	return userMenus, err
}

func (r *MenuRepository) GetUserPermissions(accUser string) ([]accountentities.UserMenu, error) {
	var userMenus []accountentities.UserMenu
	err := database.PG.Preload("Menu").Where("acc_user = ? AND is_active = ?", accUser, true).Find(&userMenus).Error
	return userMenus, err
}

func (r *MenuRepository) SetUserPermission(userMenu *accountentities.UserMenu) error {
	var existing accountentities.UserMenu
	err := database.PG.Where("acc_user = ? AND menu_id = ?", userMenu.AccUser, userMenu.MenuID).First(&existing).Error
	if err == nil {
		userMenu.ID = existing.ID
		return database.PG.Save(userMenu).Error
	} else {
		return database.PG.Create(userMenu).Error
	}
}

func (r *MenuRepository) DeleteUserPermission(accUser string, menuID uint) error {
	return database.PG.Where("acc_user = ? AND menu_id = ?", accUser, menuID).Delete(&accountentities.UserMenu{}).Error
}

func (r *MenuRepository) CheckUserPermission(accUser string, menuCode string, action string) (bool, error) {
	var menu accountentities.Menu
	if err := database.PG.Where("code = ? AND is_active = ?", menuCode, true).First(&menu).Error; err != nil {
		return false, nil
	}
	var userMenu accountentities.UserMenu
	if err := database.PG.Where("acc_user = ? AND menu_id = ? AND is_active = ?", accUser, menu.ID, true).First(&userMenu).Error; err != nil {
		return false, nil
	}
	switch action {
	case "view":
		return userMenu.CanView, nil
	case "create":
		return userMenu.CanCreate, nil
	case "update":
		return userMenu.CanUpdate, nil
	case "delete":
		return userMenu.CanDelete, nil
	case "export":
		return userMenu.CanExport, nil
	case "print":
		return userMenu.CanPrint, nil
	case "approve":
		return userMenu.CanApprove, nil
	default:
		return false, nil
	}
}

func (r *MenuRepository) GetAllUsersWithPermissions() ([]string, error) {
	var users []string
	err := database.PG.Model(&accountentities.UserMenu{}).Distinct("acc_user").Where("is_active = ?", true).Pluck("acc_user", &users).Error
	return users, err
}

func (r *MenuRepository) SetUserPermissionsBulk(accUser string, permissions []accountentities.UserMenu) error {
	if err := database.PG.Where("acc_user = ?", accUser).Delete(&accountentities.UserMenu{}).Error; err != nil {
		return err
	}
	if len(permissions) > 0 {
		for i := range permissions {
			permissions[i].AccUser = accUser
		}
		return database.PG.Create(&permissions).Error
	}
	return nil
}
