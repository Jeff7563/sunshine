package auth

import (
	"net/http"
	"strings"
	"sunshine/entities"
	accountentities "sunshine/entities/accounts"
	"sunshine/repositories"
	"sunshine/services"
	"time"

	"github.com/gin-gonic/gin"
)

// Handler จัดการ HTTP requests ที่เกี่ยวข้องกับ authentication
type Handler struct {
	authRepo   *repositories.AuthRepository
	jwtService *services.JWTService
}

// NewHandler สร้าง Auth handler ใหม่
func NewHandler(jwtService *services.JWTService) *Handler {
	return &Handler{
		authRepo:   repositories.NewAuthRepository(),
		jwtService: jwtService,
	}
}

// Login จัดการการเข้าสู่ระบบ - POST /auth/login
func (h *Handler) Login(c *gin.Context) {
	var req entities.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
		return
	}

	account, err := h.authRepo.FindByUsername(req.Username)
	if err != nil || !h.authRepo.CheckPassword(req.Password, account.AccPass) {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid username or password"})
		return
	}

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
		getRoleName(account),
		req.RememberMe,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to generate token"})
		return
	}

	c.JSON(http.StatusOK, entities.AuthResponse{
		Token:   token,
		Account: accountResponse(account),
	})
}

func (h *Handler) Me(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
		return
	}

	account, err := h.authRepo.FindByID(userID.(int))
	if err != nil {
		c.JSON(http.StatusNotFound, entities.ErrorResponse{Error: "account not found"})
		return
	}

	c.JSON(http.StatusOK, accountResponse(account))
}

func (h *Handler) Session(c *gin.Context) {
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
			Role:      asString(c.GetString("role")),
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

func (h *Handler) Refresh(c *gin.Context) {
	tokenString, ok := extractBearerToken(c)
	if !ok {
		return
	}

	newToken, err := h.jwtService.RefreshToken(tokenString)
	if err != nil {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid or expired token"})
		return
	}

	claims, err := h.jwtService.ValidateToken(newToken)
	if err != nil {
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to generate token"})
		return
	}

	c.JSON(http.StatusOK, entities.AuthResponse{Token: newToken, Account: entities.AccountResponse{ID: claims.UserID, Username: claims.Username}})
}

func (h *Handler) Logout(c *gin.Context) {
	tokenString, ok := extractBearerToken(c)
	if !ok {
		return
	}

	if err := h.jwtService.RevokeToken(tokenString); err != nil {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid or expired token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "logged out"})
}

func asString(v interface{}) string {
	if s, ok := v.(string); ok {
		return s
	}
	return ""
}

func extractBearerToken(c *gin.Context) (string, bool) {
	authHeader := c.GetHeader("Authorization")
	if authHeader == "" {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "authorization header required"})
		return "", false
	}

	const bearerPrefix = "Bearer "
	if !strings.HasPrefix(authHeader, bearerPrefix) {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid authorization format"})
		return "", false
	}

	token := strings.TrimSpace(strings.TrimPrefix(authHeader, bearerPrefix))
	if token == "" {
		c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "invalid authorization format"})
		return "", false
	}

	return token, true
}

func accountResponse(account *accountentities.Account) entities.AccountResponse {
	return entities.AccountResponse{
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
		Role:        getRoleName(account),
	}
}

func getRoleName(account *accountentities.Account) string {
	if account.Role != nil {
		return account.Role.Name
	}
	return ""
}
