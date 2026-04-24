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

// FindByUsername ค้นหา account จาก username (AccUser)
func (r *AuthRepository) FindByUsername(username string) (*accountentities.Account, error) {
	query := authAccountQuery()
	if query == nil {
		return nil, errors.New("account database is not configured")
	}

	var account accountentities.Account
	result := query.Where("AccUser = ?", username).First(&account)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil, errors.New("account not found")
	}
	if result.Error != nil {
		return nil, result.Error
	}
	return &account, nil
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

// FindPostgresAccount ค้นหาข้อมูลเพิ่มเติมจาก PostgreSQL โดยใช้ AccID (จาก MySQL)
func (r *AuthRepository) FindPostgresAccount(accID int) (*accountentities.PGAccount, error) {
	db := database.GetDB()
	if db == nil {
		return nil, errors.New("postgres database not connected")
	}

	var account accountentities.PGAccount
	// เพิ่ม Preload Role เพื่อให้ได้ข้อมูลชื่อบทบาทด้วย
	result := db.Preload("Role").Where("AccID = ?", accID).First(&account)
	if result.Error != nil {
		return nil, result.Error
	}
	return &account, nil
}

// GetDefaultRoleID ค้นหา ID ของ Role พื้นฐาน (user)
func (r *AuthRepository) GetDefaultRoleID() *uint {
	db := database.GetDB()
	if db == nil {
		return nil
	}

	var role accountentities.Role
	// ค้นหา Role ที่มี code หรือ name เป็น "user"
	if err := db.Where("code = ? OR name = ?", "user", "User").First(&role).Error; err == nil {
		return &role.ID
	}
	return nil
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

// GetAllPGAccounts ดึงข้อมูล PGAccount ทั้งหมดจาก Postgres พร้อม Role
func (r *AccountRepository) GetAllPGAccounts() ([]accountentities.PGAccount, error) {
	db := database.GetDB()
	if db == nil {
		return nil, errors.New("postgres database not connected")
	}

	var pgAccounts []accountentities.PGAccount
	result := db.Preload("Role").Find(&pgAccounts)
	if result.Error != nil {
		return nil, result.Error
	}
	return pgAccounts, nil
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

// GetPGAccountByID ดึงข้อมูลเสริมจาก Postgres พร้อม Role
func (r *AccountRepository) GetPGAccountByID(id int) (*accountentities.PGAccount, error) {
	db := database.GetDB()
	if db == nil {
		return nil, errors.New("postgres database not connected")
	}

	var pgAccount accountentities.PGAccount
	result := db.Preload("Role").Where("AccID = ?", id).First(&pgAccount)
	if result.Error != nil {
		return nil, result.Error
	}
	return &pgAccount, nil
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

// UpdateAccountRole อัปเดต role_id ของ account (อัปเดตลง Postgres เพราะเป็นระบบสิทธิ์ใหม่)
func (r *AccountRepository) UpdateAccountRole(id int, roleID uint) error {
	db := database.GetDB()
	if db == nil {
		return errors.New("postgres database not connected")
	}

	var pgAccount accountentities.PGAccount
	// 1. ลองหาข้อมูลใน Postgres ก่อน
	err := db.Where("AccID = ?", id).First(&pgAccount).Error

	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// 2. ถ้ายังไม่มีใน Postgres (ยังไม่เคย Login) ให้ไปดึงข้อมูลจาก MySQL มาสร้างให้ก่อน
			acc, err := r.GetAccountByID(id)
			if err != nil {
				return err // ถ้าใน MySQL ก็ไม่มี แสดงว่าไม่มี User นี้จริงๆ
			}

			// ถ้าไม่ได้ระบุ roleID มา ให้ลองหา Default Role (user)
			finalRoleID := &roleID
			if roleID == 0 {
				authRepo := AuthRepository{}
				finalRoleID = authRepo.GetDefaultRoleID()
			}

			pgAccount = accountentities.PGAccount{
				AccID:          acc.AccID,
				AccUser:        acc.AccUser,
				GroupComID_acc: acc.GroupComID_acc,
				BranchID:       acc.BranchID,
				PositionID:     acc.PositionID,
				DepID:          acc.DepID,
				RoleID:         finalRoleID,
			}
			return db.Create(&pgAccount).Error
		}
		return err
	}

	// 3. ถ้ามี Record ใน Postgres อยู่แล้ว ให้อัปเดตเฉพาะ RoleID
	return db.Model(&pgAccount).Update("RoleID", roleID).Error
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
