package repositories

import (
	"strings"
	"sunshine/database"
	accountentities "sunshine/entities/accounts"

	"gorm.io/gorm"
)

// MenuRepository จัดการข้อมูลสิทธิ์เมนูใน PostgreSQL
type MenuRepository struct{}

func NewMenuRepository() *MenuRepository {
	return &MenuRepository{}
}

// GetMenusByUserID ดึงเมนูที่ผู้ใช้มีสิทธิ์เข้าถึง
func (r *MenuRepository) GetMenusByUserID(userID int) ([]accountentities.MenuPermission, error) {
	var menus []accountentities.MenuPermission
	err := database.GetDB().
		Where("user_id = ? AND can_view = ?", userID, true).
		Order("menu_code ASC").
		Find(&menus).Error
	if err != nil {
		return nil, err
	}
	return menus, nil
}

// HasMenuAccess เช็กว่าผู้ใช้เข้าถึงเมนูนี้ได้หรือไม่
func (r *MenuRepository) HasMenuAccess(userID int, menuCode string) (bool, error) {
	var count int64
	err := database.GetDB().
		Model(&accountentities.MenuPermission{}).
		Where("user_id = ? AND LOWER(menu_code) = ? AND can_view = ?", userID, strings.ToLower(menuCode), true).
		Count(&count).Error
	if err != nil {
		return false, err
	}
	return count > 0, nil
}

// UpsertMenuPermission เพิ่มหรืออัปเดตสิทธิ์เมนูของผู้ใช้
func (r *MenuRepository) UpsertMenuPermission(req accountentities.UpsertMenuPermissionRequest) (*accountentities.MenuPermission, error) {
	menuCode := strings.ToLower(strings.TrimSpace(req.MenuCode))
	menuName := strings.TrimSpace(req.MenuName)

	var rec accountentities.MenuPermission
	err := database.GetDB().Where("user_id = ? AND menu_code = ?", req.UserID, menuCode).First(&rec).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			rec = accountentities.MenuPermission{
				UserID:    req.UserID,
				MenuCode:  menuCode,
				MenuName:  menuName,
				CanView:   req.CanView,
				CanCreate: req.CanCreate,
				CanUpdate: req.CanUpdate,
				CanDelete: req.CanDelete,
			}
			if createErr := database.GetDB().Create(&rec).Error; createErr != nil {
				return nil, createErr
			}
			return &rec, nil
		}
		return nil, err
	}

	rec.MenuName = menuName
	rec.CanView = req.CanView
	rec.CanCreate = req.CanCreate
	rec.CanUpdate = req.CanUpdate
	rec.CanDelete = req.CanDelete
	if saveErr := database.GetDB().Save(&rec).Error; saveErr != nil {
		return nil, saveErr
	}

	return &rec, nil
}
