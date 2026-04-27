package auth

import (
	"fmt"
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

// LoginIntranet จัดการการเข้าสู่ระบบผ่าน Intranet Token - POST /auth/login-intranet
func (h *Handler) LoginIntranet(c *gin.Context) {
	var req authdto.IntranetLoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	// 1. ตรวจสอบ token กับ Intranet API
	intranetService := authservice.NewIntranetService()
	intranetAccount, err := intranetService.VerifyTokenWithCustomToken(req.Token)
	if err != nil {
		shared.RespondUnauthorized(c, fmt.Sprintf("intranet verification failed: %v", err))
		return
	}

	// 2. ค้นหาหรือสร้าง account ใน MySQL
	var account *accountentities.Account
	account, err = h.authRepo.FindByUsername(intranetAccount.Data.AccUser)
	if err != nil {
		// สร้าง account ใหม่จากข้อมูล Intranet
		log.Printf("[DEBUG] Auth: Creating new user %s from Intranet", intranetAccount.Data.AccUser)
		account = &accountentities.Account{
			AccID:          intranetAccount.Data.AccID,
			AccUser:        intranetAccount.Data.AccUser,
			AccFname:       intranetAccount.Data.AccFname,
			AccLname:       intranetAccount.Data.AccLname,
			AccStatus:      intranetAccount.Data.AccStatus,
			AccDuty:        intranetAccount.Data.AccDuty,
			AccTel:         intranetAccount.Data.AccTel,
			Email:          intranetAccount.Data.Email,
			NickName_acc:   intranetAccount.Data.NickName_acc,
			GroupComID_acc: intranetAccount.Data.GroupComID_acc,
			BranchID:       intranetAccount.Data.BranchID,
			PositionID:     intranetAccount.Data.PositionID,
			DepID:          intranetAccount.Data.DepID,
		}
	} else {
		// อัปเดตข้อมูลจาก Intranet
		log.Printf("[DEBUG] Auth: Updating user %s from Intranet", intranetAccount.Data.AccUser)
		updates := map[string]interface{}{
			"AccFname":       intranetAccount.Data.AccFname,
			"AccLname":       intranetAccount.Data.AccLname,
			"AccStatus":      intranetAccount.Data.AccStatus,
			"AccDuty":        intranetAccount.Data.AccDuty,
			"AccTel":         intranetAccount.Data.AccTel,
			"Email":          intranetAccount.Data.Email,
			"NickName_acc":   intranetAccount.Data.NickName_acc,
			"BranchID":       intranetAccount.Data.BranchID,
			"DepID":          intranetAccount.Data.DepID,
			"PositionID":     intranetAccount.Data.PositionID,
			"GroupComID_acc": intranetAccount.Data.GroupComID_acc,
		}
		database.GetDB().Model(account).Updates(updates)
	}

	// 3. Sync ข้อมูลไปยัง PostgreSQL โดยใช้ AccID เป็นหลัก
	pgAccount, err := h.authRepo.FindPostgresAccount(account.AccID)
	if err != nil {
		// ถ้ายังไม่มีใน Postgres ให้สร้างใหม่
		log.Printf("[DEBUG] Auth: Syncing new user %s (ID: %d) to PostgreSQL from Intranet", account.AccUser, account.AccID)
		newPgAccount := accountentities.PGAccount{
			AccID:          account.AccID,
			AccUser:        account.AccUser,
			GroupComID_acc: account.GroupComID_acc,
			BranchID:       account.BranchID,
			PositionID:     account.PositionID,
			DepID:          account.DepID,
			RoleID:         h.authRepo.GetDefaultRoleID(),
		}
		database.GetDB().Create(&newPgAccount)
		pgAccount, _ = h.authRepo.FindPostgresAccount(account.AccID)
	}

	// ผูก Role ที่ได้จาก Postgres กลับเข้ากับ account หลัก
	if pgAccount != nil {
		account.RoleID = pgAccount.RoleID
		account.Role = pgAccount.Role
	}

	token, err := h.jwtService.GenerateToken(buildTokenPayload(account))
	if err != nil {
		shared.RespondError(c, 500, "failed to generate token")
		return
	}

	// Fetch menus for the user
	menus, _ := h.fetchUserMenus(account.AccUser)

	c.JSON(http.StatusOK, authdto.AuthResponse{
		Token:   token,
		Account: accountResponse(account),
		Menus:   menus,
	})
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

func accountResponse(account *accountentities.Account) authdto.AccountResponse {
	return authdto.AccountResponse{
		AccID:          account.AccID,
		AccUser:        account.AccUser,
		AccFname:       account.AccFname,
		AccLname:       account.AccLname,
		AccStatus:      account.AccStatus,
		AccDuty:        account.AccDuty,
		AccTel:         account.AccTel,
		Email:          account.Email,
		GroupComID_acc: account.GroupComID_acc,
		BranchID:       account.BranchID,
		PositionID:     account.PositionID,
		DepID:          account.DepID,
		Role:           getRoleName(account),
	}
}

func accountResponseFromPG(pgAccount *accountentities.PGAccount) authdto.AccountResponse {
	roleName := ""
	if pgAccount.Role != nil {
		roleName = pgAccount.Role.Name
	}

	return authdto.AccountResponse{
		AccID:          pgAccount.AccID,
		AccUser:        pgAccount.AccUser,
		AccFname:       "",
		AccLname:       "",
		AccStatus:      "",
		AccDuty:        "",
		AccTel:         "",
		Email:          "",
		GroupComID_acc: pgAccount.GroupComID_acc,
		BranchID:       pgAccount.BranchID,
		PositionID:     pgAccount.PositionID,
		DepID:          pgAccount.DepID,
		Role:           roleName,
	}
}

func getRoleName(account *accountentities.Account) string {
	if account.Role != nil {
		return account.Role.Name
	}
	return ""
}

func buildTokenPayload(account *accountentities.Account) authservice.TokenPayload {
	return authservice.TokenPayload{
		AccID:          account.AccID,
		AccUser:        account.AccUser,
		AccFname:       account.AccFname,
		AccLname:       account.AccLname,
		AccStatus:      account.AccStatus,
		AccDuty:        account.AccDuty,
		AccTel:         account.AccTel,
		Email:          account.Email,
		GroupComID_acc: account.GroupComID_acc,
		BranchID:       account.BranchID,
		PositionID:     account.PositionID,
		DepID:          account.DepID,
		Role:           getRoleName(account),
	}
}
