package repositories

import (
	"database/sql"
	"errors"
	"sunshine/database"
	"sunshine/entities"
	"time"

	"golang.org/x/crypto/bcrypt"
)

// UserRepository จัดการการเข้าถึงข้อมูลผู้ใช้ในฐานข้อมูล
type UserRepository struct{}

// NewUserRepository สร้าง UserRepository ใหม่
func NewUserRepository() *UserRepository {
	return &UserRepository{}
}

// HashPassword เข้ารหัสรหัสผ่านด้วย bcrypt
func (r *UserRepository) HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), 14)
	return string(bytes), err
}

// CheckPassword ตรวจสอบรหัสผ่าน (รองรับทั้ง bcrypt และ plain text สำหรับข้อมูลเก่า)
func (r *UserRepository) CheckPassword(password, storedPassword string) bool {
	// ลองตรวจสอบด้วย bcrypt ก่อน
	err := bcrypt.CompareHashAndPassword([]byte(storedPassword), []byte(password))
	if err == nil {
		return true
	}
	// ถ้า bcrypt ไม่ตรงกัน ให้เทียบ plain text (สำหรับข้อมูลเก่าที่ยังไม่ได้เข้ารหัส)
	return password == storedPassword
}

// Create สร้างผู้ใช้ใหม่ในฐานข้อมูล (ใช้ตาราง account)
func (r *UserRepository) Create(username, password string) (*entities.User, error) {
	// หมายเหตุ: เก็บรหัสผ่านแบบ plain text เพื่อให้ตรงกับ schema เดิม (AccPass varchar(20))
	// สำหรับ production ควร: ALTER TABLE account MODIFY AccPass VARCHAR(255); แล้วใช้ bcrypt

	query := `INSERT INTO account (AccUser, AccPass) VALUES (?, ?)`
	result, err := database.DB.Exec(query, username, password)
	if err != nil {
		return nil, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return nil, err
	}

	// สร้างและคืนค่า user object
	return &entities.User{
		ID:           int(id),
		Username:     username,
		PasswordHash: password,
		CreatedAt:    time.Now(),
	}, nil
}

// FindByUsername ค้นหาผู้ใช้จากชื่อผู้ใช้ (AccUser)
func (r *UserRepository) FindByUsername(username string) (*entities.User, error) {
	var user entities.User
	query := `SELECT AccID, AccUser, AccPass FROM account WHERE AccUser = ?`
	err := database.DB.QueryRow(query, username).Scan(&user.ID, &user.Username, &user.PasswordHash)
	if err == sql.ErrNoRows {
		return nil, errors.New("user not found")
	}
	if err != nil {
		return nil, err
	}
	user.CreatedAt = time.Now()
	return &user, nil
}

// FindByID ค้นหาผู้ใช้จาก ID (AccID)
func (r *UserRepository) FindByID(id int) (*entities.User, error) {
	var user entities.User
	query := `SELECT AccID, AccUser, AccPass FROM account WHERE AccID = ?`
	err := database.DB.QueryRow(query, id).Scan(&user.ID, &user.Username, &user.PasswordHash)
	if err == sql.ErrNoRows {
		return nil, errors.New("user not found")
	}
	if err != nil {
		return nil, err
	}
	user.CreatedAt = time.Now()
	return &user, nil
}

// AccountRepository จัดการการเข้าถึงข้อมูล account ในฐานข้อมูล
type AccountRepository struct{}

// NewAccountRepository สร้าง AccountRepository ใหม่
func NewAccountRepository() *AccountRepository {
	return &AccountRepository{}
}

// GetAllAccounts ดึงข้อมูล account ทั้งหมดจากตาราง account
func (r *AccountRepository) GetAllAccounts() ([]entities.Account, error) {
	// Query ที่ดึงข้อมูลทั้งหมดจากตาราง account (ใช้ IFNULL เพื่อจัดการค่า NULL)
	query := `SELECT AccID, GroupComID_acc, BranchID, PositionID, DepID, IFNULL(AccStatus, ''), UkhID,
	          IDCard, IFNULL(AccUser, ''), IFNULL(AccPass, ''), IFNULL(AccSex, ''), PreName_acc, IFNULL(AccFname, ''), IFNULL(AccLname, ''), IFNULL(NickName_acc, ''),
	          IFNULL(AccDuty, ''), IFNULL(AccTel, ''), IFNULL(AccLine, ''), IFNULL(AccFacebook, ''), IFNULL(AccPicShowName, ''), IFNULL(AccPicPath, ''),
	          IFNULL(AccAddress, ''), IFNULL(AccAddressNow, ''), AccStart, AccEnd, IFNULL(OnOff, ''), IFNULL(OffStatus, ''), IFNULL(Email, ''),
	          pdpa_acc, IFNULL(Signature_acc, ''), IFNULL(BankID_acc, ''), IFNULL(BankName_acc, '')
	          FROM account`

	rows, err := database.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	// วนลูปอ่านข้อมูลแต่ละ row และเก็บลง slice
	var accounts []entities.Account
	for rows.Next() {
		var account entities.Account
		err := rows.Scan(
			&account.AccID, &account.GroupComID_acc, &account.BranchID, &account.PositionID,
			&account.DepID, &account.AccStatus, &account.UkhID, &account.IDCard,
			&account.AccUser, &account.AccPass, &account.AccSex, &account.PreName_acc, &account.AccFname,
			&account.AccLname, &account.NickName_acc, &account.AccDuty, &account.AccTel,
			&account.AccLine, &account.AccFacebook, &account.AccPicShowName, &account.AccPicPath,
			&account.AccAddress, &account.AccAddressNow, &account.AccStart, &account.AccEnd,
			&account.OnOff, &account.OffStatus, &account.Email,
			&account.PdpaAcc, &account.SignatureAcc, &account.BankIDAcc, &account.BankNameAcc,
		)
		if err != nil {
			return nil, err
		}
		accounts = append(accounts, account)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return accounts, nil
}

// GetAccountByID ดึงข้อมูล account ที่ระบุด้วย ID
func (r *AccountRepository) GetAccountByID(id int) (*entities.Account, error) {
	// Query เฉพาะ account ที่ตรงกับ ID
	query := `SELECT AccID, GroupComID_acc, BranchID, PositionID, DepID, IFNULL(AccStatus, ''), UkhID,
	          IDCard, IFNULL(AccUser, ''), IFNULL(AccPass, ''), IFNULL(AccSex, ''), PreName_acc, IFNULL(AccFname, ''), IFNULL(AccLname, ''), IFNULL(NickName_acc, ''),
	          IFNULL(AccDuty, ''), IFNULL(AccTel, ''), IFNULL(AccLine, ''), IFNULL(AccFacebook, ''), IFNULL(AccPicShowName, ''), IFNULL(AccPicPath, ''),
	          IFNULL(AccAddress, ''), IFNULL(AccAddressNow, ''), AccStart, AccEnd, IFNULL(OnOff, ''), IFNULL(OffStatus, ''), IFNULL(Email, ''),
	          pdpa_acc, IFNULL(Signature_acc, ''), IFNULL(BankID_acc, ''), IFNULL(BankName_acc, '')
	          FROM account WHERE AccID = ?`

	var account entities.Account
	err := database.DB.QueryRow(query, id).Scan(
		&account.AccID, &account.GroupComID_acc, &account.BranchID, &account.PositionID,
		&account.DepID, &account.AccStatus, &account.UkhID, &account.IDCard,
		&account.AccUser, &account.AccPass, &account.AccSex, &account.PreName_acc, &account.AccFname,
		&account.AccLname, &account.NickName_acc, &account.AccDuty, &account.AccTel,
		&account.AccLine, &account.AccFacebook, &account.AccPicShowName, &account.AccPicPath,
		&account.AccAddress, &account.AccAddressNow, &account.AccStart, &account.AccEnd,
		&account.OnOff, &account.OffStatus, &account.Email,
		&account.PdpaAcc, &account.SignatureAcc, &account.BankIDAcc, &account.BankNameAcc,
	)

	if err == sql.ErrNoRows {
		return nil, errors.New("account not found")
	}
	if err != nil {
		return nil, err
	}

	return &account, nil
}
