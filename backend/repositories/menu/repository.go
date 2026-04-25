package menurepo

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
	existing.MenuLevel = menu.MenuLevel
	existing.OrderNum = menu.OrderNum
	existing.ShowInNavbar = menu.ShowInNavbar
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

func (r *MenuRepository) ListVisibleAccountMenus(accUser string) ([]accountentities.UserMenu, error) {
	var accountMenus []accountentities.UserMenu
	err := r.db.Preload("Menu").
		Joins("JOIN ac_menus_main ON ac_menus_main.id = ac_mn_menus_sub.menu_id AND ac_menus_main.is_active = true").
		Where("ac_mn_menus_sub.acc_user = ? AND ac_mn_menus_sub.is_active = ? AND ac_mn_menus_sub.can_view = ?", accUser, true, true).
		Order("ac_menus_main.parent_id ASC NULLS FIRST").
		Order("ac_menus_main.order_num ASC").
		Find(&accountMenus).Error
	return accountMenus, err
}

func (r *MenuRepository) ListAccountPermissions(accUser string) ([]accountentities.UserMenu, error) {
	var accountPermissions []accountentities.UserMenu
	err := r.db.Preload("Menu").
		Joins("JOIN ac_menus_main ON ac_menus_main.id = ac_mn_menus_sub.menu_id AND ac_menus_main.is_active = true").
		Where("ac_mn_menus_sub.acc_user = ? AND ac_mn_menus_sub.is_active = ?", accUser, true).
		Order("ac_menus_main.parent_id ASC NULLS FIRST").
		Order("ac_menus_main.order_num ASC").
		Find(&accountPermissions).Error
	return accountPermissions, err
}

func (r *MenuRepository) GetAccountPermissionByMenuCode(accUser string, menuCode string) (*accountentities.UserMenu, error) {
	if r.db == nil {
		// In isolated middleware tests DB may be unset; treat as no permission.
		return nil, gorm.ErrRecordNotFound
	}

	var accountPermission accountentities.UserMenu
	err := r.db.
		Joins("JOIN ac_menus_main ON ac_menus_main.id = ac_mn_menus_sub.menu_id AND ac_menus_main.is_active = true").
		Where("ac_mn_menus_sub.acc_user = ? AND ac_mn_menus_sub.is_active = ? AND ac_menus_main.code = ?", accUser, true, menuCode).
		First(&accountPermission).Error
	if err != nil {
		return nil, err
	}
	return &accountPermission, nil
}

func (r *MenuRepository) ListUsersWithPermissions() ([]string, error) {
	var users []string
	err := r.db.Model(&accountentities.UserMenu{}).Distinct("acc_user").Where("is_active = ?", true).Order("acc_user ASC").Pluck("acc_user", &users).Error
	return users, err
}

func (r *MenuRepository) ReplaceAccountPermissions(accUser string, permissions []accountentities.UserMenu) error {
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
