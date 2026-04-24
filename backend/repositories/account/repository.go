package accountrepo

import (
	"errors"
	"sunshine/database"
	accountentities "sunshine/entities/accounts"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

// AuthRepository จัดการการเข้าถึงข้อมูล account สำหรับ authentication
type AuthRepository struct{}

func accountQuery() *gorm.DB {
	db := database.GetAccountDB()
	if db == nil {
		return nil
	}

	return db.Model(&accountentities.Account{})
}

func authAccountQuery() *gorm.DB {
	db := database.GetAccountDB()
	if db == nil {
		return nil
	}

	if db.Migrator().HasTable("account") {
		return db.Table("account")
	}

	return db.Model(&accountentities.Account{})
}

// NewAuthRepository สร้าง AuthRepository ใหม่
func NewAuthRepository() *AuthRepository {
	return &AuthRepository{}
}

// CheckPassword ตรวจสอบรหัสผ่าน (รองรับทั้ง bcrypt และ plain text สำหรับข้อมูลเก่า)
func (r *AuthRepository) CheckPassword(password, storedPassword string) bool {
	// ลองตรวจสอบด้วย bcrypt ก่อน
	err := bcrypt.CompareHashAndPassword([]byte(storedPassword), []byte(password))
	if err == nil {
		return true
	}
	// ถ้า bcrypt ไม่ตรงกัน ให้เทียบ plain text (สำหรับข้อมูลเก่าที่ยังไม่ได้เข้ารหัส)
	return password == storedPassword
}

// FindByUsername ค้นหา account จาก username (AccUser) และคืนค่าพร้อมรหัสผ่าน
func (r *AuthRepository) FindByUsername(username string) (*accountentities.Account, string, error) {
	query := authAccountQuery()
	if query == nil {
		return nil, "", errors.New("account database is not configured")
	}

	var account accountentities.Account
	var password string

	// ดึงข้อมูลหลักลง struct และดึง AccPass แยกออกมาลงตัวแปร
	result := query.Select("*, AccPass as pass").Where("AccUser = ?", username).First(&account)
	// หมายเหตุ: GORM จะ map "AccPass as pass" เข้า struct ไม่ได้ถ้าไม่มีฟิลด์ แต่เราสามารถใช้ Scan ได้
	row := query.Select("AccPass").Where("AccUser = ?", username).Row()
	row.Scan(&password)

	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil, "", errors.New("account not found")
	}
	if result.Error != nil {
		return nil, "", result.Error
	}
	return &account, password, nil
}

// FindByID ค้นหา account จาก ID (AccID)
func (r *AuthRepository) FindByID(id int) (*accountentities.Account, error) {
	query := authAccountQuery()
	if query == nil {
		return nil, errors.New("account database is not configured")
	}

	var account accountentities.Account
	result := query.Where("AccID = ?", id).First(&account)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil, errors.New("account not found")
	}
	if result.Error != nil {
		return nil, result.Error
	}
	return &account, nil
}

// FindPostgresAccount ค้นหาข้อมูลเพิ่มเติมจาก PostgreSQL (เช่น Role)
func (r *AuthRepository) FindPostgresAccount(accUser string) (*accountentities.Account, error) {
	db := database.GetDB() // ดึง PostgreSQL connection
	if db == nil {
		return nil, errors.New("postgres database not connected")
	}

	var account accountentities.Account
	// ค้นหาในตาราง ac_account ของ Postgres โดยใช้ AccUser
	result := db.Preload("Role").Where("AccUser = ?", accUser).First(&account)
	if result.Error != nil {
		return nil, result.Error
	}
	return &account, nil
}

// AccountRepository จัดการการเข้าถึงข้อมูล account ในฐานข้อมูล
type AccountRepository struct{}

// NewAccountRepository สร้าง AccountRepository ใหม่
func NewAccountRepository() *AccountRepository {
	return &AccountRepository{}
}

// GetAllAccounts ดึงข้อมูล account ทั้งหมดจากตาราง account
func (r *AccountRepository) GetAllAccounts() ([]accountentities.Account, error) {
	var accounts []accountentities.Account
	result := accountQuery().Find(&accounts)
	if result.Error != nil {
		return nil, result.Error
	}
	return accounts, nil
}

// GetAccountByID ดึงข้อมูล account ที่ระบุด้วย ID
func (r *AccountRepository) GetAccountByID(id int) (*accountentities.Account, error) {
	var account accountentities.Account
	result := accountQuery().Where("AccID = ?", id).First(&account)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil, errors.New("account not found")
	}
	if result.Error != nil {
		return nil, result.Error
	}
	return &account, nil
}

// CreateAccount สร้าง account ใหม่ในฐานข้อมูลบัญชีผู้ใช้
func (r *AccountRepository) CreateAccount(account *accountentities.Account) error {
	query := accountQuery()
	if query == nil {
		return errors.New("account database is not configured")
	}

	// หมายเหตุ: ฟังก์ชันนี้ถูกจำกัดเพราะไม่มีฟิลด์ AccPass ใน slim struct
	return query.Create(account).Error
}

// UpdateAccountProfile อัปเดตข้อมูลส่วนตัวที่แก้ไขได้ของ account
func (r *AccountRepository) UpdateAccountProfile(id int, updates map[string]interface{}) error {
	result := accountQuery().Where("AccID = ?", id).Updates(updates)
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return errors.New("account not found")
	}
	return nil
}

// UpdateAccountRole อัปเดต role_id ของ account (ใช้สำหรับเปลี่ยนบทบาทพนักงาน)
func (r *AccountRepository) UpdateAccountRole(id int, roleID uint) error {
	result := accountQuery().Where("AccID = ?", id).Update("role_id", roleID)
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return errors.New("account not found")
	}
	return nil
}

// DeleteAccount ลบ account ตามรหัสบัญชีผู้ใช้
func (r *AccountRepository) DeleteAccount(id int) error {
	query := accountQuery()
	if query == nil {
		return errors.New("account database is not configured")
	}

	result := query.Where("AccID = ?", id).Delete(&accountentities.Account{})
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return errors.New("account not found")
	}

	return nil
}
