package services

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"log"
	"strconv"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/redis/go-redis/v9"
)

// JWTService จัดการการสร้าง ตรวจสอบ และยกเลิกโทเค็น JWT
// รวมถึงระบบยกเลิกโทเค็นและการจำกัดให้ผู้ใช้มีได้เพียงหนึ่ง session
type JWTService struct {
	SecretKey   string
	redisClient *redis.Client
}

// Claims โครงสร้างข้อมูลที่เก็บในโทเค็น JWT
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
	Facebook    string    `json:"facebook"`      // เฟซบุ๊ก
	PicShowName string    `json:"pic_show_name"` // ชื่อไฟล์รูปโปรไฟล์
	PicPath     string    `json:"pic_path"`      // ที่อยู่ไฟล์ของรูปโปรไฟล์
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
	Role        string    `json:"role"`          // ชื่อบทบาท
	jwt.RegisteredClaims
}

const redisOperationTimeout = 5 * time.Second

// NewJWTService สร้าง JWTService ใหม่พร้อม Redis สำหรับเก็บ session state
func NewJWTService(secretKey, redisURL string) (*JWTService, error) {
	options, err := redis.ParseURL(redisURL)
	if err != nil {
		return nil, err
	}

	client := redis.NewClient(options)
	ctx, cancel := context.WithTimeout(context.Background(), redisOperationTimeout)
	defer cancel()

	if err := client.Ping(ctx).Err(); err != nil {
		return nil, err
	}

	return &JWTService{
		SecretKey:   secretKey,
		redisClient: client,
	}, nil
}

// newTokenID สร้างรหัสโทเค็นแบบสุ่ม (ใช้เป็น JTI ใน JWT)
func newTokenID() (string, error) {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

// GenerateToken สร้างโทเค็น JWT ใหม่พร้อมข้อมูลผู้ใช้ครบถ้วน
// ถ้ามีโทเค็นเก่าอยู่แล้ว จะยกเลิกโทเค็นเก่าอัตโนมัติเพื่อให้เหลือ session เดียว
func (s *JWTService) GenerateToken(userID int, username, firstName, lastName, status, duty, tel, email string,
	groupComID, branchID, positionID, depID, ukhID int, idCard, sex string, preName int,
	nickName, line, facebook, picShowName, picPath, address, addressNow string,
	accStart, accEnd time.Time, onOff, offStatus string, pdpa int, signature, bankID, bankName string,
	role string, rememberMe bool) (string, error) {
	// สร้างรหัสโทเค็นใหม่
	tokenID, err := newTokenID()
	if err != nil {
		return "", err
	}

	now := time.Now()
	// Access token: 15 นาที (security best practice)
	// Refresh token จะมีอายุยาวกว่า
	expiresAt := now.Add(15 * time.Minute)

	// สร้าง claims ของ JWT พร้อมข้อมูลผู้ใช้ทั้งหมด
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
		Role:        role,
		RegisteredClaims: jwt.RegisteredClaims{
			ID:        tokenID,
			ExpiresAt: jwt.NewNumericDate(expiresAt),
			IssuedAt:  jwt.NewNumericDate(now),
		},
	}

	// เซ็นโทเค็น JWT
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString([]byte(s.SecretKey))
	if err != nil {
		log.Printf("[DEBUG] JWT: Failed to sign token for user %d: %v", userID, err)
		return "", err
	}

	log.Printf("[DEBUG] JWT: Generated token ID %s for user %d (expires at %v)", tokenID, userID, expiresAt)

	if err := s.replaceActiveSession(userID, tokenID, expiresAt); err != nil {
		log.Printf("[DEBUG] JWT: Failed to replace active session in Redis for user %d: %v", userID, err)
		return "", err
	}

	return tokenString, nil
}

func activeSessionKey(userID int) string {
	return "jwt:active:" + redisKeySegment(userID)
}

func sessionKey(tokenID string) string {
	return "jwt:session:" + tokenID
}

func revokedTokenKey(tokenID string) string {
	return "jwt:revoked:" + tokenID
}

func redisKeySegment(userID int) string {
	return strconv.Itoa(userID)
}

func (s *JWTService) redisContext() (context.Context, context.CancelFunc) {
	return context.WithTimeout(context.Background(), redisOperationTimeout)
}

func (s *JWTService) replaceActiveSession(userID int, tokenID string, expiresAt time.Time) error {
	ttl := time.Until(expiresAt)
	if ttl <= 0 {
		return errors.New("token already expired")
	}

	ctx, cancel := s.redisContext()
	defer cancel()

	oldTokenID, err := s.redisClient.Get(ctx, activeSessionKey(userID)).Result()
	if err != nil && !errors.Is(err, redis.Nil) {
		return err
	}

	pipe := s.redisClient.TxPipeline()
	pipe.Set(ctx, activeSessionKey(userID), tokenID, ttl)
	pipe.HSet(ctx, sessionKey(tokenID), map[string]interface{}{
		"user_id": userID,
		"status":  "active",
	})
	pipe.Expire(ctx, sessionKey(tokenID), ttl)

	if oldTokenID != "" && oldTokenID != tokenID {
		oldTTL, ttlErr := s.redisClient.TTL(ctx, sessionKey(oldTokenID)).Result()
		if ttlErr != nil && !errors.Is(ttlErr, redis.Nil) {
			log.Printf("[DEBUG] Redis: Error getting TTL for token %s: %v", oldTokenID, ttlErr)
			return ttlErr
		}
		if oldTTL > 0 {
			log.Printf("[DEBUG] JWT: Revoking old session %s for user %d (remaining TTL: %v)", oldTokenID, userID, oldTTL)
			pipe.Set(ctx, revokedTokenKey(oldTokenID), "1", oldTTL)
		}
		pipe.Del(ctx, sessionKey(oldTokenID))
	}

	_, err = pipe.Exec(ctx)
	if err != nil {
		log.Printf("[DEBUG] Redis: Failed to execute session replacement pipeline: %v", err)
	} else {
		log.Printf("[DEBUG] JWT: Successfully updated session in Redis for user %d (Active: %s)", userID, tokenID)
	}
	return err
}

func (s *JWTService) isRevoked(tokenID string) (bool, error) {
	if tokenID == "" {
		return false, nil
	}

	ctx, cancel := s.redisContext()
	defer cancel()

	count, err := s.redisClient.Exists(ctx, revokedTokenKey(tokenID)).Result()
	if err != nil {
		return false, err
	}

	return count > 0, nil
}

func (s *JWTService) revokeByClaims(claims *Claims) error {
	if claims == nil || claims.ID == "" || claims.ExpiresAt == nil {
		return nil
	}

	ttl := time.Until(claims.ExpiresAt.Time)
	if ttl <= 0 {
		return nil
	}

	ctx, cancel := s.redisContext()
	defer cancel()

	activeTokenID, err := s.redisClient.Get(ctx, activeSessionKey(claims.UserID)).Result()
	if err != nil && !errors.Is(err, redis.Nil) {
		return err
	}

	pipe := s.redisClient.TxPipeline()
	pipe.Set(ctx, revokedTokenKey(claims.ID), "1", ttl)
	pipe.Del(ctx, sessionKey(claims.ID))
	if activeTokenID == claims.ID {
		pipe.Del(ctx, activeSessionKey(claims.UserID))
	}

	_, err = pipe.Exec(ctx)
	return err
}

func (s *JWTService) isActiveSession(userID int, tokenID string) (bool, error) {
	if tokenID == "" {
		return false, nil
	}

	ctx, cancel := s.redisContext()
	defer cancel()

	activeTokenID, err := s.redisClient.Get(ctx, activeSessionKey(userID)).Result()
	if errors.Is(err, redis.Nil) {
		return false, nil
	}
	if err != nil {
		return false, err
	}

	if activeTokenID != tokenID {
		return false, nil
	}

	count, err := s.redisClient.Exists(ctx, sessionKey(tokenID)).Result()
	if err != nil {
		return false, err
	}

	return count > 0, nil
}

// ValidateToken ตรวจสอบและ parse JWT token
// ตรวจสอบทั้ง signature, วันหมดอายุ, revocation status, และ active session
func (s *JWTService) ValidateToken(tokenString string) (*Claims, error) {
	claims := &Claims{}

	// Parse และตรวจสอบ signature ของ token
	token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
		// ตรวจสอบวิธีการเซ็น (signing method)
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			log.Printf("[DEBUG] JWT: Unexpected signing method: %v", token.Header["alg"])
			return nil, errors.New("invalid signing method")
		}
		return []byte(s.SecretKey), nil
	})

	if err != nil {
		log.Printf("[DEBUG] JWT: Token parse error: %v", err)
		return nil, err
	}

	if !token.Valid {
		log.Printf("[DEBUG] JWT: Token is physically invalid")
		return nil, errors.New("invalid token")
	}

	// ตรวจสอบว่า token ถูกยกเลิกหรือไม่
	revoked, err := s.isRevoked(claims.ID)
	if err != nil {
		log.Printf("[DEBUG] Redis: Failed to check revocation status for token %s: %v", claims.ID, err)
		return nil, err
	}
	if revoked {
		log.Printf("[DEBUG] JWT: Token %s (User %d) has been revoked", claims.ID, claims.UserID)
		return nil, errors.New("token revoked")
	}

	// ตรวจสอบว่ายังเป็น active session หรือถูกแทนที่โดย token ใหม่
	active, err := s.isActiveSession(claims.UserID, claims.ID)
	if err != nil {
		log.Printf("[DEBUG] Redis: Failed to check active session for user %d: %v", claims.UserID, err)
		return nil, err
	}
	if !active {
		log.Printf("[DEBUG] JWT: Token %s (User %d) is no longer the active session (superseded)", claims.ID, claims.UserID)
		return nil, errors.New("token superseded")
	}

	log.Printf("[DEBUG] JWT: Token %s validated successfully for user %d", claims.ID, claims.UserID)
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
	return s.revokeByClaims(claims)
}

// RefreshToken สร้าง access token ใหม่จาก refresh token หรือ access token เก่า
// Note: ปัจจุบันยังใช้ access token refresh กัน แต่ควรแยก refresh token ในอนาคต
func (s *JWTService) RefreshToken(oldToken string) (string, error) {
	// ตรวจสอบ token เก่า
	claims, err := s.ValidateToken(oldToken)
	if err != nil {
		return "", err
	}

	// ยกเลิก token เก่าเพื่อป้องกันการนำ token เก่ามาใช้ซ้ำ
	if err := s.revokeByClaims(claims); err != nil {
		return "", err
	}

	// สร้าง access token ใหม่ (15 นาที)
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
		claims.Role,
		false, // rememberMe ไม่ใช้แล้วเพราะ access token สั้นอยู่แล้ว
	)
}
