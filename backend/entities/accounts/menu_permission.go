package entities

import "time"

// MenuPermission เก็บสิทธิ์การเข้าถึงเมนูของผู้ใช้ใน PostgreSQL
type MenuPermission struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    int       `gorm:"index:idx_user_menu,unique;not null" json:"user_id"`
	MenuCode  string    `gorm:"size:100;index:idx_user_menu,unique;not null" json:"menu_code"`
	MenuName  string    `gorm:"size:255;not null" json:"menu_name"`
	CanView   bool      `gorm:"default:true" json:"can_view"`
	CanCreate bool      `gorm:"default:false" json:"can_create"`
	CanUpdate bool      `gorm:"default:false" json:"can_update"`
	CanDelete bool      `gorm:"default:false" json:"can_delete"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// TableName กำหนดชื่อตารางใน PostgreSQL
func (MenuPermission) TableName() string {
	return "menu_permissions"
}

// UpsertMenuPermissionRequest ใช้สำหรับเพิ่ม/แก้ไขสิทธิ์เมนูของผู้ใช้
type UpsertMenuPermissionRequest struct {
	UserID    int    `json:"user_id" binding:"required"`
	MenuCode  string `json:"menu_code" binding:"required"`
	MenuName  string `json:"menu_name" binding:"required"`
	CanView   bool   `json:"can_view"`
	CanCreate bool   `json:"can_create"`
	CanUpdate bool   `json:"can_update"`
	CanDelete bool   `json:"can_delete"`
}
