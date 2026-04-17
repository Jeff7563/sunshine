package repositories

import (
	"sunshine/database"
	accountentities "sunshine/entities/accounts"

	"gorm.io/gorm"
)

type MenuRepository struct {
	db *gorm.DB
}

func NewMenuRepository() *MenuRepository {
	return &MenuRepository{db: database.GetDB()}
}

func (r *MenuRepository) ListActiveMenus() ([]accountentities.Menu, error) {
	var menus []accountentities.Menu
	err := r.db.Where("is_active = ?", true).Order("parent_id ASC NULLS FIRST").Order("order_num ASC").Order("id ASC").Find(&menus).Error
	return menus, err
}

func (r *MenuRepository) FindMenuByID(id uint) (*accountentities.Menu, error) {
	var menu accountentities.Menu
	err := r.db.First(&menu, id).Error
	if err != nil {
		return nil, err
	}
	return &menu, nil
}

func (r *MenuRepository) FindMenuByCode(code string) (*accountentities.Menu, error) {
	var menu accountentities.Menu
	err := r.db.Where("code = ?", code).First(&menu).Error
	if err != nil {
		return nil, err
	}
	return &menu, nil
}

func (r *MenuRepository) UpsertMenuByCode(menu *accountentities.Menu) (*accountentities.Menu, error) {
	var existing accountentities.Menu
	err := r.db.Where("code = ?", menu.Code).First(&existing).Error
	if err != nil {
		if err != gorm.ErrRecordNotFound {
			return nil, err
		}
		if err := r.db.Create(menu).Error; err != nil {
			return nil, err
		}
		return menu, nil
	}

	existing.Name = menu.Name
	existing.Path = menu.Path
	existing.Icon = menu.Icon
	existing.ParentID = menu.ParentID
	existing.OrderNum = menu.OrderNum
	existing.Description = menu.Description
	existing.IsActive = menu.IsActive

	if err := r.db.Save(&existing).Error; err != nil {
		return nil, err
	}

	return &existing, nil
}

func (r *MenuRepository) CreateMenu(menu *accountentities.Menu) error {
	return r.db.Create(menu).Error
}

func (r *MenuRepository) UpdateMenu(menu *accountentities.Menu) error {
	return r.db.Save(menu).Error
}

func (r *MenuRepository) SoftDeleteMenu(id uint) error {
	return r.db.Model(&accountentities.Menu{}).Where("id = ?", id).Update("is_active", false).Error
}

func (r *MenuRepository) ListVisibleUserMenus(accUser string) ([]accountentities.UserMenu, error) {
	var userMenus []accountentities.UserMenu
	err := r.db.Preload("Menu").
		Joins("JOIN mn_menus ON mn_menus.id = mn_user_menus.menu_id AND mn_menus.is_active = true").
		Where("mn_user_menus.acc_user = ? AND mn_user_menus.is_active = ? AND mn_user_menus.can_view = ?", accUser, true, true).
		Order("mn_menus.parent_id ASC NULLS FIRST").
		Order("mn_menus.order_num ASC").
		Find(&userMenus).Error
	return userMenus, err
}

func (r *MenuRepository) ListUserPermissions(accUser string) ([]accountentities.UserMenu, error) {
	var userMenus []accountentities.UserMenu
	err := r.db.Preload("Menu").
		Joins("JOIN mn_menus ON mn_menus.id = mn_user_menus.menu_id AND mn_menus.is_active = true").
		Where("mn_user_menus.acc_user = ? AND mn_user_menus.is_active = ?", accUser, true).
		Order("mn_menus.parent_id ASC NULLS FIRST").
		Order("mn_menus.order_num ASC").
		Find(&userMenus).Error
	return userMenus, err
}

func (r *MenuRepository) GetUserPermissionByMenuCode(accUser string, menuCode string) (*accountentities.UserMenu, error) {
	var userMenu accountentities.UserMenu
	err := r.db.
		Joins("JOIN mn_menus ON mn_menus.id = mn_user_menus.menu_id AND mn_menus.is_active = true").
		Where("mn_user_menus.acc_user = ? AND mn_user_menus.is_active = ? AND mn_menus.code = ?", accUser, true, menuCode).
		First(&userMenu).Error
	if err != nil {
		return nil, err
	}
	return &userMenu, nil
}

func (r *MenuRepository) ListUsersWithPermissions() ([]string, error) {
	var users []string
	err := r.db.Model(&accountentities.UserMenu{}).Distinct("acc_user").Where("is_active = ?", true).Order("acc_user ASC").Pluck("acc_user", &users).Error
	return users, err
}

func (r *MenuRepository) ReplaceUserPermissions(accUser string, permissions []accountentities.UserMenu) error {
	return r.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Unscoped().Where("acc_user = ?", accUser).Delete(&accountentities.UserMenu{}).Error; err != nil {
			return err
		}

		if len(permissions) == 0 {
			return nil
		}

		for i := range permissions {
			permissions[i].AccUser = accUser
		}

		return tx.Create(&permissions).Error
	})
}
