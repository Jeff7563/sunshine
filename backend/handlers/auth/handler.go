package auth

import (
	"log"
	"net/http"
	"strings"
	"time"

	"sunshine/database"
	authdto "sunshine/dto/auth"
	accountentities "sunshine/entities/accounts"
	accountrepo "sunshine/repositories/account"
	authservice "sunshine/services/auth"
	menuservice "sunshine/services/menu"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
)

// Handler จัดการ HTTP requests ที่เกี่ยวข้องกับ authentication
type Handler struct {
	authRepo    *accountrepo.AuthRepository
	jwtService  *authservice.JWTService
	menuService *menuservice.MenuService
}

// NewHandler สร้าง Auth handler ใหม่
func NewHandler(jwtService *authservice.JWTService, menuService *menuservice.MenuService) *Handler {
	return &Handler{
		authRepo:    accountrepo.NewAuthRepository(),
		jwtService:  jwtService,
		menuService: menuService,
	}
}

// Login เข้าสู่ระบบด้วย username/password - POST /auth/login
func (h *Handler) Login(c *gin.Context) {
	var req struct {
		Username string `json:"username" binding:"required"`
		Password string `json:"password" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	// ตรวจสอบกับ Intranet API
	intranet := authservice.NewIntranetService()
	intranetAcc, err := intranet.VerifyUserCredentials(req.Username, req.Password)
	if err != nil {
		log.Printf("[AUTH] intranet verification failed for user %q: %v", req.Username, err)
		if isIntranetUnavailableError(err) {
			shared.RespondError(c, http.StatusServiceUnavailable, "intranet service unavailable")
			return
		}
		shared.RespondUnauthorized(c, err.Error())
		return
	}

	// Sync ไปยัง PostgreSQL
	pgAcc, err := h.authRepo.FindPostgresAccount(intranetAcc.Data.AccID)
	if err != nil {
		// สร้างใหม่ถ้ายังไม่มี
		pgAcc = &accountentities.PGAccount{
			AccID:    intranetAcc.Data.AccID,
			AccUser:  intranetAcc.Data.AccUser,
			BranchID: intranetAcc.Data.BranchID,
			DepID:    intranetAcc.Data.DepID,
			RoleID:   h.authRepo.GetDefaultRoleID(),
		}
		database.GetDB().Create(pgAcc)
	}

	// สร้าง JWT token
	payload := authservice.TokenPayload{
		AccID:    intranetAcc.Data.AccID,
		AccUser:  intranetAcc.Data.AccUser,
		AccFname: intranetAcc.Data.AccFname,
		AccLname: intranetAcc.Data.AccLname,
		Email:    intranetAcc.Data.Email,
		BranchID: intranetAcc.Data.BranchID,
		DepID:    intranetAcc.Data.DepID,
	}
	if pgAcc != nil && pgAcc.Role != nil {
		payload.Role = pgAcc.Role.Name
	}

	token, err := h.jwtService.GenerateToken(payload)
	if err != nil {
		shared.RespondError(c, 500, "Failed to generate token")
		return
	}

	menus, _ := h.fetchUserMenus(intranetAcc.Data.AccUser)

	c.JSON(http.StatusOK, authdto.AuthResponse{
		Token: token,
		Account: authdto.AccountResponse{
			AccID:    intranetAcc.Data.AccID,
			AccUser:  intranetAcc.Data.AccUser,
			AccFname: intranetAcc.Data.AccFname,
			AccLname: intranetAcc.Data.AccLname,
			Email:    intranetAcc.Data.Email,
		},
		Menus: menus,
	})
}

// Me ดึงข้อมูล account ปัจจุบัน - GET /me
func (h *Handler) Me(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		shared.RespondUnauthorized(c, "unauthorized")
		return
	}

	// ดึงข้อมูลจาก PostgreSQL (userID คือ AccID)
	pgAccount, err := h.authRepo.FindPostgresAccount(userID.(int))
	if err != nil {
		shared.RespondNotFound(c, "account not found")
		return
	}

	// Fetch menus for the user
	menus, _ := h.fetchUserMenus(pgAccount.AccUser)

	c.JSON(http.StatusOK, authdto.AuthResponse{
		Account: accountResponseFromPG(pgAccount),
		Menus:   menus,
	})
}

// fetchUserMenus helper function to get menus based on user permissions
func (h *Handler) fetchUserMenus(accUser string) ([]authdto.MenuResponse, error) {
	var menuResponses []authdto.MenuResponse

	userMenus, err := h.menuService.GetMyMenus(accUser)
	if err != nil {
		return nil, err
	}

	for _, userMenu := range userMenus {
		if userMenu.Menu == nil {
			continue
		}

		menuResponses = append(menuResponses, authdto.MenuResponse{
			ID:           userMenu.Menu.ID,
			Name:         userMenu.Menu.Name,
			Code:         userMenu.Menu.Code,
			Path:         userMenu.Menu.Path,
			Icon:         userMenu.Menu.Icon,
			OrderNum:     userMenu.Menu.OrderNum,
			ParentID:     userMenu.Menu.ParentID,
			MenuLevel:    userMenu.Menu.MenuLevel,
			ShowInNavbar: userMenu.Menu.ShowInNavbar,
			IsActive:     userMenu.Menu.IsActive,
			Description:  userMenu.Menu.Description,
			Permissions: map[string]bool{
				"view":   userMenu.CanView,
				"create": userMenu.CanCreate,
				"update": userMenu.CanUpdate,
				"cancel": userMenu.CanCancel,
				"export": userMenu.CanExport,
				"print":  userMenu.CanPrint,
			},
		})
	}
	return menuResponses, nil
}

func (h *Handler) Session(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		shared.RespondUnauthorized(c, "unauthorized")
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

	response := authdto.SessionResponse{
		Account: authdto.AccountResponse{
			AccID:     userID.(int),
			AccUser:   username.(string),
			AccFname:  asString(firstName),
			AccLname:  asString(lastName),
			AccStatus: asString(status),
			AccDuty:   asString(duty),
			AccTel:    asString(tel),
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
		shared.RespondUnauthorized(c, "invalid or expired token")
		return
	}

	claims, err := h.jwtService.ValidateToken(newToken)
	if err != nil {
		shared.RespondError(c, 500, "failed to generate token")
		return
	}

	c.JSON(http.StatusOK, authdto.AuthResponse{Token: newToken, Account: authdto.AccountResponse{AccID: claims.AccID, AccUser: claims.AccUser}})
}

func (h *Handler) Logout(c *gin.Context) {
	tokenString, ok := extractBearerToken(c)
	if !ok {
		return
	}

	if err := h.jwtService.RevokeToken(tokenString); err != nil {
		shared.RespondUnauthorized(c, "invalid or expired token")
		return
	}

	shared.RespondSuccess(c, "logged out")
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
		shared.RespondUnauthorized(c, "authorization header required")
		return "", false
	}

	const bearerPrefix = "Bearer "
	if !strings.HasPrefix(authHeader, bearerPrefix) {
		shared.RespondUnauthorized(c, "invalid authorization format")
		return "", false
	}

	token := strings.TrimSpace(strings.TrimPrefix(authHeader, bearerPrefix))
	if token == "" {
		shared.RespondUnauthorized(c, "invalid authorization format")
		return "", false
	}

	return token, true
}

func isIntranetUnavailableError(err error) bool {
	if err == nil {
		return false
	}
	msg := strings.ToLower(err.Error())
	return strings.Contains(msg, "no route to host") ||
		strings.Contains(msg, "connection refused") ||
		strings.Contains(msg, "i/o timeout") ||
		strings.Contains(msg, "network is unreachable") ||
		strings.Contains(msg, "no such host")
}

func accountResponseFromPG(pgAccount *accountentities.PGAccount) authdto.AccountResponse {
	roleName := ""
	if pgAccount.Role != nil {
		roleName = pgAccount.Role.Name
	}

	return authdto.AccountResponse{
		AccID:    pgAccount.AccID,
		AccUser:  pgAccount.AccUser,
		BranchID: pgAccount.BranchID,
		DepID:    pgAccount.DepID,
		Role:     roleName,
	}
}
