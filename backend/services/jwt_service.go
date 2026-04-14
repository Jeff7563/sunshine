package services

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// JWTService จัดการการสร้าง ตรวจสอบ และยกเลิก JWT tokens
// รวมถึงระบบการยกเลิก token (revocation) และการจำกัด session เดียวต่อผู้ใช้
type JWTService struct {
	SecretKey string               // Secret key สำหรับเซ็น JWT
	mu        sync.RWMutex         // Mutex สำหรับป้องกัน race condition
	revoked   map[string]time.Time // เก็บ token ที่ถูกยกเลิกแล้ว (tokenID -> expiresAt)
	active    map[int]string       // เก็บ token ที่ active อยู่ของแต่ละผู้ใช้ (userID -> tokenID)
	tokenExp  map[string]time.Time // เก็บเวลาหมดอายุของ token (tokenID -> expiresAt)
}

// Claims โครงสร้างข้อมูลที่เก็บใน JWT token
type Claims struct {
	UserID      int       `json:"user_id"`       // รหัสผู้ใช้
	Username    string    `json:"username"`      // ชื่อผู้ใช้
	FirstName   string    `json:"first_name"`    // ชื่อ
	LastName    string    `json:"last_name"`     // นามสกุล
	Status      string    `json:"status"`        // สถานะ
	Duty        string    `json:"duty"`          // ตำแหน่ง
	Tel         string    `json:"tel"`           // เบอร์โทรศัพท์
	Email       string    `json:"email"`         // อีเมล
	GroupComID  int       `json:"group_com_id"`  // รหัสกลุ่มบริษัท
	BranchID    int       `json:"branch_id"`     // รหัสสาขา
	PositionID  int       `json:"position_id"`   // รหัสตำแหน่งงาน
	DepID       int       `json:"dep_id"`        // รหัสแผนก
	UkhID       int       `json:"ukh_id"`        // รหัส UKH
	IDCard      string    `json:"id_card"`       // เลขบัตรประชาชน
	Sex         string    `json:"sex"`           // เพศ
	PreName     int       `json:"pre_name"`      // คำนำหน้าชื่อ
	NickName    string    `json:"nick_name"`     // ชื่อเล่น
	Line        string    `json:"line"`          // LINE ID
	Facebook    string    `json:"facebook"`      // Facebook
	PicShowName string    `json:"pic_show_name"` // ชื่อไฟล์รูปโปรไฟล์
	PicPath     string    `json:"pic_path"`      // path ของรูปโปรไฟล์
	Address     string    `json:"address"`       // ที่อยู่ตามทะเบียนบ้าน
	AddressNow  string    `json:"address_now"`   // ที่อยู่ปัจจุบัน
	AccStart    time.Time `json:"acc_start"`     // วันที่เริ่มงาน
	AccEnd      time.Time `json:"acc_end"`       // วันที่สิ้นสุดงาน
	OnOff       string    `json:"on_off"`        // สถานะเปิด/ปิดการใช้งาน
	OffStatus   string    `json:"off_status"`    // สถานะการออก
	Pdpa        int       `json:"pdpa"`          // สถานะ PDPA
	Signature   string    `json:"signature"`     // ลายเซ็น
	BankID      string    `json:"bank_id"`       // รหัสธนาคาร
	BankName    string    `json:"bank_name"`     // ชื่อบัญชีธนาคาร
	jwt.RegisteredClaims
}

// NewJWTService สร้าง JWTService ใหม่พร้อม revocation store
func NewJWTService(secretKey string) *JWTService {
	return &JWTService{
		SecretKey: secretKey,
		revoked:   make(map[string]time.Time),
		active:    make(map[int]string),
		tokenExp:  make(map[string]time.Time),
	}
}

// newTokenID สร้าง random token ID (ใช้เป็น JTI ใน JWT)
func newTokenID() (string, error) {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

// GenerateToken สร้าง JWT token ใหม่พร้อมข้อมูลเต็ม
// ถ้ามี token เก่าอยู่แล้ว จะยกเลิก token เก่าอัตโนมัติ (single session)
func (s *JWTService) GenerateToken(userID int, username, firstName, lastName, status, duty, tel, email string,
	groupComID, branchID, positionID, depID, ukhID int, idCard, sex string, preName int,
	nickName, line, facebook, picShowName, picPath, address, addressNow string,
	accStart, accEnd time.Time, onOff, offStatus string, pdpa int, signature, bankID, bankName string,
	rememberMe bool) (string, error) {
	// สร้าง token ID ใหม่
	tokenID, err := newTokenID()
	if err != nil {
		return "", err
	}

	now := time.Now()
	// ถ้า rememberMe = true ให้ token อายุ 30 วัน ถ้าไม่ใช้ 24 ชั่วโมง
	var expiresAt time.Time
	if rememberMe {
		expiresAt = now.Add(30 * 24 * time.Hour) // 30 วัน
	} else {
		expiresAt = now.Add(24 * time.Hour) // 24 ชั่วโมง
	}

	// ตรวจสอบและยกเลิก token เก่าถ้ามี (เพื่อให้มีแค่ session เดียวต่อผู้ใช้)
	s.mu.Lock()
	if oldTokenID, ok := s.active[userID]; ok && oldTokenID != "" {
		if oldExp, hasExp := s.tokenExp[oldTokenID]; hasExp {
			s.revoked[oldTokenID] = oldExp
		} else {
			s.revoked[oldTokenID] = expiresAt
		}
	}
	// บันทึก token ใหม่เป็น active token ของผู้ใช้
	s.active[userID] = tokenID
	s.tokenExp[tokenID] = expiresAt
	s.mu.Unlock()

	// สร้าง JWT claims พร้อมข้อมูลเต็ม
	claims := Claims{
		UserID:      userID,
		Username:    username,
		FirstName:   firstName,
		LastName:    lastName,
		Status:      status,
		Duty:        duty,
		Tel:         tel,
		Email:       email,
		GroupComID:  groupComID,
		BranchID:    branchID,
		PositionID:  positionID,
		DepID:       depID,
		UkhID:       ukhID,
		IDCard:      idCard,
		Sex:         sex,
		PreName:     preName,
		NickName:    nickName,
		Line:        line,
		Facebook:    facebook,
		PicShowName: picShowName,
		PicPath:     picPath,
		Address:     address,
		AddressNow:  addressNow,
		AccStart:    accStart,
		AccEnd:      accEnd,
		OnOff:       onOff,
		OffStatus:   offStatus,
		Pdpa:        pdpa,
		Signature:   signature,
		BankID:      bankID,
		BankName:    bankName,
		RegisteredClaims: jwt.RegisteredClaims{
			ID:        tokenID,
			ExpiresAt: jwt.NewNumericDate(expiresAt),
			IssuedAt:  jwt.NewNumericDate(now),
		},
	}

	// เซ็น JWT token
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(s.SecretKey))
}

// isRevoked ตรวจสอบว่า token ถูกยกเลิกแล้วหรือยัง
func (s *JWTService) isRevoked(tokenID string, now time.Time) bool {
	if tokenID == "" {
		return false
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	// ลบข้อมูล token ที่หมดอายุแล้วออกจาก revocation list
	for id, expiresAt := range s.revoked {
		if now.After(expiresAt) {
			delete(s.revoked, id)
			delete(s.tokenExp, id)
		}
	}

	// ตรวจสอบว่า token นี้ถูกยกเลิกหรือไม่
	expiresAt, ok := s.revoked[tokenID]
	if !ok {
		return false
	}

	// ถ้าหมดอายุแล้วก็ลบออก
	if now.After(expiresAt) {
		delete(s.revoked, tokenID)
		delete(s.tokenExp, tokenID)
		return false
	}

	return true
}

// revokeByClaims ยกเลิก token โดยเพิ่มเข้า revocation list
func (s *JWTService) revokeByClaims(claims *Claims) {
	if claims == nil || claims.ID == "" || claims.ExpiresAt == nil {
		return
	}

	s.mu.Lock()
	s.revoked[claims.ID] = claims.ExpiresAt.Time
	// ลบออกจาก active session ถ้า token นี้ตรงกัน
	if activeID, ok := s.active[claims.UserID]; ok && activeID == claims.ID {
		delete(s.active, claims.UserID)
	}
	s.mu.Unlock()
}

// isActiveSession ตรวจสอบว่า token นี้เป็น active session ของผู้ใช้หรือไม่
func (s *JWTService) isActiveSession(userID int, tokenID string) bool {
	if tokenID == "" {
		return false
	}

	s.mu.RLock()
	activeTokenID, ok := s.active[userID]
	s.mu.RUnlock()
	if !ok {
		return false
	}

	return activeTokenID == tokenID
}

// ValidateToken ตรวจสอบและ parse JWT token
// ตรวจสอบทั้ง signature, วันหมดอายุ, revocation status, และ active session
func (s *JWTService) ValidateToken(tokenString string) (*Claims, error) {
	claims := &Claims{}

	// Parse และตรวจสอบ signature ของ token
	token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
		// ตรวจสอบวิธีการเซ็น (signing method)
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("invalid signing method")
		}
		return []byte(s.SecretKey), nil
	})

	if err != nil {
		return nil, err
	}

	if !token.Valid {
		return nil, errors.New("invalid token")
	}

	// ตรวจสอบว่า token ถูกยกเลิกหรือไม่
	if s.isRevoked(claims.ID, time.Now()) {
		return nil, errors.New("token revoked")
	}

	// ตรวจสอบว่ายังเป็น active session หรือถูกแทนที่โดย token ใหม่
	if !s.isActiveSession(claims.UserID, claims.ID) {
		return nil, errors.New("token superseded")
	}

	return claims, nil
}

// RevokeToken ยกเลิก token ที่ระบุจนถึงเวลาหมดอายุ
func (s *JWTService) RevokeToken(tokenString string) error {
	// ตรวจสอบ token ก่อน
	claims, err := s.ValidateToken(tokenString)
	if err != nil {
		return err
	}

	// เพิ่มเข้า revocation list
	s.revokeByClaims(claims)
	return nil
}

// RefreshToken สร้าง token ใหม่ที่มีอายุยาวขึ้นจาก token เก่า
func (s *JWTService) RefreshToken(oldToken string) (string, error) {
	// ตรวจสอบ token เก่า
	claims, err := s.ValidateToken(oldToken)
	if err != nil {
		return "", err
	}

	// ยกเลิก token เก่าเพื่อป้องกันการนำ token เก่ามาใช้ซ้ำ
	s.revokeByClaims(claims)

	// สร้าง token ใหม่ด้วยข้อมูลผู้ใช้เดิมจาก claims
	return s.GenerateToken(
		claims.UserID,
		claims.Username,
		claims.FirstName,
		claims.LastName,
		claims.Status,
		claims.Duty,
		claims.Tel,
		claims.Email,
		claims.GroupComID,
		claims.BranchID,
		claims.PositionID,
		claims.DepID,
		claims.UkhID,
		claims.IDCard,
		claims.Sex,
		claims.PreName,
		claims.NickName,
		claims.Line,
		claims.Facebook,
		claims.PicShowName,
		claims.PicPath,
		claims.Address,
		claims.AddressNow,
		claims.AccStart,
		claims.AccEnd,
		claims.OnOff,
		claims.OffStatus,
		claims.Pdpa,
		claims.Signature,
		claims.BankID,
		claims.BankName,
		false, // ไม่ได้ remember me ตอน refresh
	)
}
