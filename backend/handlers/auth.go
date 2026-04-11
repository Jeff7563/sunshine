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
	userRepo   *repositories.UserRepository
	jwtService *services.JWTService
}

// NewAuthHandler สร้าง AuthHandler ใหม่
func NewAuthHandler(jwtService *services.JWTService) *AuthHandler {
	return &AuthHandler{
		userRepo:   repositories.NewUserRepository(),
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

	// สร้างผู้ใช้ใหม่ในฐานข้อมูล
	user, err := h.userRepo.Create(req.Username, req.Password)
	if err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: "username already exists or database error"})
		return
	}

	// สร้าง JWT token สำหรับผู้ใช้ใหม่
	token, err := h.jwtService.GenerateToken(user.ID, user.Username)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to generate token"})
		return
	}

	// ส่งผลลัพธ์กลับไป
	c.JSON(http.StatusCreated, entities.AuthResponse{
		Token: token,
		User: entities.UserResponse{
			ID:       user.ID,
			Username: user.Username,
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

	// ค้นหาผู้ใช้จากฐานข้อมูล
	user, err := h.userRepo.FindByUsername(req.Username)
	if err != nil || !h.userRepo.CheckPassword(req.Password, user.PasswordHash) {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid username or password"})
		return
	}

	// สร้าง JWT token (จะยกเลิก token เก่าถ้ามี - single session per user)
	token, err := h.jwtService.GenerateToken(user.ID, user.Username)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to generate token"})
		return
	}

	// ส่ง token และข้อมูลผู้ใช้กลับไป
	c.JSON(http.StatusOK, entities.AuthResponse{
		Token: token,
		User: entities.UserResponse{
			ID:       user.ID,
			Username: user.Username,
		},
	})
}

// Me ดึงข้อมูลผู้ใช้ปัจจุบันจาก token - GET /me
func (h *AuthHandler) Me(c *gin.Context) {
	// ดึง user_id จาก context (ถูกเซ็ตโดย AuthMiddleware)
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}

	// ค้นหาข้อมูลผู้ใช้จากฐานข้อมูล
	user, err := h.userRepo.FindByID(userID.(int))
	if err != nil {
		c.JSON(http.StatusNotFound, entities.ErrorResponse{Error: "user not found"})
		return
	}

	// ส่งข้อมูลผู้ใช้กลับไป
	c.JSON(http.StatusOK, entities.UserResponse{
		ID:       user.ID,
		Username: user.Username,
	})
}

// Session ดึงข้อมูล session ปัจจุบันจาก JWT claims - GET /auth/session
func (h *AuthHandler) Session(c *gin.Context) {
	// ดึงข้อมูลจาก context (ถูกเซ็ตโดย AuthMiddleware)
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}

	username, _ := c.Get("username")
	issuedAt, _ := c.Get("issued_at")
	expiresAt, _ := c.Get("expires_at")

	// สร้าง response พร้อมข้อมูล session
	response := entities.SessionResponse{
		User: entities.UserResponse{
			ID:       userID.(int),
			Username: username.(string),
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
		User: entities.UserResponse{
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
