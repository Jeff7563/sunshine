package repositories

import (
	"errors"
	"sunshine/database"
	accountentities "sunshine/entities/accounts"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

// AuthRepository จัดการการเข้าถึงข้อมูล account สำหรับ authentication
type AuthRepository struct{}

// NewAuthRepository สร้าง AuthRepository ใหม่
func NewAuthRepository() *AuthRepository {
	return &AuthRepository{}
}

// HashPassword เข้ารหัสรหัสผ่านด้วย bcrypt
func (r *AuthRepository) HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), 14)
	return string(bytes), err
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

// Create สร้าง account ใหม่ในฐานข้อมูล
func (r *AuthRepository) Create(username, password string) (*accountentities.Account, error) {
	// หมายเหตุ: เก็บรหัสผ่านแบบ plain text เพื่อให้ตรงกับ schema เดิม (AccPass varchar(20))
	// สำหรับ production ควร: ALTER TABLE account MODIFY AccPass VARCHAR(255); แล้วใช้ bcrypt

	account := &accountentities.Account{
		AccUser: username,
		AccPass: password,
	}

	result := database.GetAccountDB().Create(account)
	if result.Error != nil {
		return nil, result.Error
	}

	return account, nil
}

// FindByUsername ค้นหา account จาก username (AccUser)
func (r *AuthRepository) FindByUsername(username string) (*accountentities.Account, error) {
	var account accountentities.Account
	result := database.GetAccountDB().Where("AccUser = ?", username).First(&account)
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
	var account accountentities.Account
	result := database.GetAccountDB().First(&account, id)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil, errors.New("account not found")
	}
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
	result := database.GetAccountDB().Find(&accounts)
	if result.Error != nil {
		return nil, result.Error
	}
	return accounts, nil
}

// GetAccountByID ดึงข้อมูล account ที่ระบุด้วย ID
func (r *AccountRepository) GetAccountByID(id int) (*accountentities.Account, error) {
	var account accountentities.Account
	result := database.GetAccountDB().First(&account, id)
	if errors.Is(result.Error, gorm.ErrRecordNotFound) {
		return nil, errors.New("account not found")
	}
	if result.Error != nil {
		return nil, result.Error
	}
	return &account, nil
}
