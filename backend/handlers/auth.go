package handlers

import (
	"net/http"
	"strings"
	"sunshine/entities"
	"sunshine/repositories"
	"sunshine/services"
	"time"

	"github.com/gin-gonic/gin"
)

// AuthHandler จัดการ HTTP requests ที่เกี่ยวข้องกับ authentication
type AuthHandler struct {
	authRepo   *repositories.AuthRepository
	jwtService *services.JWTService
}

// NewAuthHandler สร้าง AuthHandler ใหม่
func NewAuthHandler(jwtService *services.JWTService) *AuthHandler {
	return &AuthHandler{
		authRepo:   repositories.NewAuthRepository(),
		jwtService: jwtService,
	}
}

// Register จัดการการลงทะเบียนผู้ใช้ใหม่ - POST /auth/register
func (h *AuthHandler) Register(c *gin.Context) {
	var req entities.RegisterRequest
	// รับข้อมูลจาก request body
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
		return
	}

	// สร้าง account ใหม่
	account, err := h.authRepo.Create(req.Username, req.Password)
	if err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: "username already exists or database error"})
		return
	}

	// สร้าง JWT token พร้อมข้อมูลเต็ม
	token, err := h.jwtService.GenerateToken(
		account.AccID,
		account.AccUser,
		account.AccFname,
		account.AccLname,
		account.AccStatus,
		account.AccDuty,
		account.AccTel,
		account.Email,
		account.GroupComID_acc,
		account.BranchID,
		account.PositionID,
		account.DepID,
		account.UkhID,
		account.IDCard,
		account.AccSex,
		account.PreName_acc,
		account.NickName_acc,
		account.AccLine,
		account.AccFacebook,
		account.AccPicShowName,
		account.AccPicPath,
		account.AccAddress,
		account.AccAddressNow,
		account.AccStart,
		account.AccEnd,
		account.OnOff,
		account.OffStatus,
		account.PdpaAcc,
		account.SignatureAcc,
		account.BankIDAcc,
		account.BankNameAcc,
		false, // ไม่ใช้ remember me ตอน register
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to generate token"})
		return
	}

	// ส่งผลลัพธ์กลับไป
	c.JSON(http.StatusCreated, entities.AuthResponse{
		Token: token,
		Account: entities.AccountResponse{
			ID:          account.AccID,
			Username:    account.AccUser,
			FirstName:   account.AccFname,
			LastName:    account.AccLname,
			Status:      account.AccStatus,
			Duty:        account.AccDuty,
			Tel:         account.AccTel,
			Email:       account.Email,
			GroupComID:  account.GroupComID_acc,
			BranchID:    account.BranchID,
			PositionID:  account.PositionID,
			DepID:       account.DepID,
			UkhID:       account.UkhID,
			IDCard:      account.IDCard,
			Sex:         account.AccSex,
			PreName:     account.PreName_acc,
			NickName:    account.NickName_acc,
			Line:        account.AccLine,
			Facebook:    account.AccFacebook,
			PicShowName: account.AccPicShowName,
			PicPath:     account.AccPicPath,
			Address:     account.AccAddress,
			AddressNow:  account.AccAddressNow,
			AccStart:    account.AccStart,
			AccEnd:      account.AccEnd,
			OnOff:       account.OnOff,
			OffStatus:   account.OffStatus,
			Pdpa:        account.PdpaAcc,
			Signature:   account.SignatureAcc,
			BankID:      account.BankIDAcc,
			BankName:    account.BankNameAcc,
		},
	})
}

// Login จัดการการเข้าสู่ระบบ - POST /auth/login
func (h *AuthHandler) Login(c *gin.Context) {
	var req entities.LoginRequest
	// รับข้อมูล username และ password
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
		return
	}

	// ค้นหา account จากฐานข้อมูล
	account, err := h.authRepo.FindByUsername(req.Username)
	if err != nil || !h.authRepo.CheckPassword(req.Password, account.AccPass) {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid username or password"})
		return
	}

	// สร้าง JWT token พร้อมข้อมูลเต็ม (single session)
	token, err := h.jwtService.GenerateToken(
		account.AccID,
		account.AccUser,
		account.AccFname,
		account.AccLname,
		account.AccStatus,
		account.AccDuty,
		account.AccTel,
		account.Email,
		account.GroupComID_acc,
		account.BranchID,
		account.PositionID,
		account.DepID,
		account.UkhID,
		account.IDCard,
		account.AccSex,
		account.PreName_acc,
		account.NickName_acc,
		account.AccLine,
		account.AccFacebook,
		account.AccPicShowName,
		account.AccPicPath,
		account.AccAddress,
		account.AccAddressNow,
		account.AccStart,
		account.AccEnd,
		account.OnOff,
		account.OffStatus,
		account.PdpaAcc,
		account.SignatureAcc,
		account.BankIDAcc,
		account.BankNameAcc,
		req.RememberMe, // ใช้ค่า remember me จาก request
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to generate token"})
		return
	}

	// ส่ง token และข้อมูล account กลับไป
	c.JSON(http.StatusOK, entities.AuthResponse{
		Token: token,
		Account: entities.AccountResponse{
			ID:          account.AccID,
			Username:    account.AccUser,
			FirstName:   account.AccFname,
			LastName:    account.AccLname,
			Status:      account.AccStatus,
			Duty:        account.AccDuty,
			Tel:         account.AccTel,
			Email:       account.Email,
			GroupComID:  account.GroupComID_acc,
			BranchID:    account.BranchID,
			PositionID:  account.PositionID,
			DepID:       account.DepID,
			UkhID:       account.UkhID,
			IDCard:      account.IDCard,
			Sex:         account.AccSex,
			PreName:     account.PreName_acc,
			NickName:    account.NickName_acc,
			Line:        account.AccLine,
			Facebook:    account.AccFacebook,
			PicShowName: account.AccPicShowName,
			PicPath:     account.AccPicPath,
			Address:     account.AccAddress,
			AddressNow:  account.AccAddressNow,
			AccStart:    account.AccStart,
			AccEnd:      account.AccEnd,
			OnOff:       account.OnOff,
			OffStatus:   account.OffStatus,
			Pdpa:        account.PdpaAcc,
			Signature:   account.SignatureAcc,
			BankID:      account.BankIDAcc,
			BankName:    account.BankNameAcc,
		},
	})
}

// Me ดึงข้อมูล account ปัจจุบันจาก token - GET /me
func (h *AuthHandler) Me(c *gin.Context) {
	// ดึง user_id จาก context (ถูกเซ็ตโดย AuthMiddleware)
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}

	// ค้นหาข้อมูล account จากฐานข้อมูล
	account, err := h.authRepo.FindByID(userID.(int))
	if err != nil {
		c.JSON(http.StatusNotFound, entities.ErrorResponse{Error: "account not found"})
		return
	}

	// ส่งข้อมูล account กลับไป
	c.JSON(http.StatusOK, entities.AccountResponse{
		ID:       account.AccID,
		Username: account.AccUser,
	})
}

// Session ดึงข้อมูล session ปัจจุบันจาก JWT claims - GET /auth/session
func (h *AuthHandler) Session(c *gin.Context) {
	// ดึงข้อมูลจาก context (ถูกเซ็ตโดย AuthMiddleware จาก JWT Claims)
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}

	username, _ := c.Get("username")
	firstName, _ := c.Get("first_name")
	lastName, _ := c.Get("last_name")
	status, _ := c.Get("status")
	duty, _ := c.Get("duty")
	tel, _ := c.Get("tel")
	email, _ := c.Get("email")
	issuedAt, _ := c.Get("issued_at")
	expiresAt, _ := c.Get("expires_at")

	// สร้าง response จากข้อมูลใน JWT Claims (ไม่ต้อง query database)
	response := entities.SessionResponse{
		Account: entities.AccountResponse{
			ID:        userID.(int),
			Username:  username.(string),
			FirstName: asString(firstName),
			LastName:  asString(lastName),
			Status:    asString(status),
			Duty:      asString(duty),
			Tel:       asString(tel),
			Email:     asString(email),
		},
	}

	if value, ok := issuedAt.(time.Time); ok {
		response.IssuedAt = value
	}
	if value, ok := expiresAt.(time.Time); ok {
		response.ExpiresAt = value
	}

	c.JSON(http.StatusOK, response)
}

// asString helper function to safely convert interface{} to string
func asString(v interface{}) string {
	if s, ok := v.(string); ok {
		return s
	}
	return ""
}

// Refresh ออก token ใหม่จาก token ปัจจุบัน - POST /auth/refresh
func (h *AuthHandler) Refresh(c *gin.Context) {
	// ดึง token จาก Authorization header
	tokenString, ok := extractBearerToken(c)
	if !ok {
		return
	}

	// ยกเลิก token เก่าและสร้าง token ใหม่
	newToken, err := h.jwtService.RefreshToken(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid or expired token"})
		return
	}

	// ดึงข้อมูลจาก token ใหม่
	claims, err := h.jwtService.ValidateToken(newToken)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to generate token"})
		return
	}

	// ส่ง token ใหม่กลับไป
	c.JSON(http.StatusOK, entities.AuthResponse{
		Token: newToken,
		Account: entities.AccountResponse{
			ID:       claims.UserID,
			Username: claims.Username,
		},
	})
}

// Logout ออกจากระบบและยกเลิก token ปัจจุบัน - POST /auth/logout
func (h *AuthHandler) Logout(c *gin.Context) {
	// ดึง token จาก Authorization header
	tokenString, ok := extractBearerToken(c)
	if !ok {
		return
	}

	// ยกเลิก token ในระบบ (เพิ่มเข้า revocation list)
	if err := h.jwtService.RevokeToken(tokenString); err != nil {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid or expired token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "logged out"})
}

// extractBearerToken ดึง JWT token จาก Authorization header
// ตรวจสอบรูปแบบ "Bearer <token>" และแยก token ออกมา
func extractBearerToken(c *gin.Context) (string, bool) {
	// ดึง Authorization header
	authHeader := c.GetHeader("Authorization")
	if authHeader == "" {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "authorization header required"})
		return "", false
	}

	// ตรวจสอบว่าขึ้นต้นด้วย "Bearer "
	const bearerPrefix = "Bearer "
	if !strings.HasPrefix(authHeader, bearerPrefix) {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid authorization format"})
		return "", false
	}

	// ตัด "Bearer " ออกและตรวจสอบว่า token ไม่ว่างเปล่า
	token := strings.TrimSpace(strings.TrimPrefix(authHeader, bearerPrefix))
	if token == "" {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid authorization format"})
		return "", false
	}

	return token, true
}
