package accountrepo

import (
	"sunshine/database"
	accountentities "sunshine/entities/accounts"

	"gorm.io/gorm"
)

type RoleRepository struct {
	db *gorm.DB
}

func NewRoleRepository() *RoleRepository {
	return &RoleRepository{db: database.GetDB()}
}

// Create เพิ่ม Role ใหม่ลงในฐานข้อมูล
func (r *RoleRepository) Create(role *accountentities.Role) error {
	return r.db.Create(role).Error
}

// FindAll ดึงรายการ Role ทั้งหมดที่ยังใช้งานอยู่ (is_active = true)
func (r *RoleRepository) FindAll() ([]accountentities.Role, error) {
	var roles []accountentities.Role
	err := r.db.Where("is_active = ?", true).Find(&roles).Error
	return roles, err
}

// FindByID ค้นหา Role ด้วย Primary Key (ID)
func (r *RoleRepository) FindByID(id uint) (*accountentities.Role, error) {
	var role accountentities.Role
	err := r.db.First(&role, id).Error
	if err != nil {
		return nil, err
	}
	return &role, nil
}

// Update บันทึกการเปลี่ยนแปลงข้อมูล Role
func (r *RoleRepository) Update(role *accountentities.Role) error {
	return r.db.Save(role).Error
}

// Delete ลบ Role แบบ Soft Delete (เปลี่ยนสถานะ is_active เป็น false)
func (r *RoleRepository) Delete(id uint) error {
	return r.db.Model(&accountentities.Role{}).Where("id = ?", id).Update("is_active", false).Error
}
