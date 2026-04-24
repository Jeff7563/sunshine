package auth

import (
	"log"
	"net/http"
	"strings"
	"time"

	authdto "sunshine/dto/auth"
	accountentities "sunshine/entities/accounts"
	accountrepo "sunshine/repositories/account"
	authservice "sunshine/services/auth"
	menuservice "sunshine/services/menu"
	"sunshine/database"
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

// Login จัดการการเข้าสู่ระบบ - POST /auth/login
func (h *Handler) Login(c *gin.Context) {
	var req authdto.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	// 1. ค้นหาตัวตนจาก MySQL
	account, err := h.authRepo.FindByUsername(req.Username)
	if err != nil || !h.authRepo.CheckPassword(req.Password, account.AccPass) {
		shared.RespondUnauthorized(c, "invalid username or password")
		return
	}

	// 2. Sync ข้อมูลไปยัง PostgreSQL (เพื่อให้ข้อมูลใน ac_account ทันสมัยเสมอ)
	pgAccount, err := h.authRepo.FindPostgresAccount(account.AccUser)
	if err != nil {
		// ถ้ายังไม่มีใน Postgres ให้สร้างใหม่
		log.Printf("[DEBUG] Auth: Syncing new user %s to PostgreSQL", account.AccUser)
		newPgAccount := *account // copy data
		// เคลียร์ฟิลด์ชื่อออกก่อนบันทึกลง Postgres
		newPgAccount.AccFname = ""
		newPgAccount.AccLname = ""
		newPgAccount.NickName_acc = ""
		
		database.GetDB().Create(&newPgAccount)
		pgAccount = &newPgAccount
	} else {
		// ถ้ามีแล้วให้อัปเดตข้อมูล (เน้นพวก ID และสถานะ ไม่เก็บชื่อซ้ำ)
		log.Printf("[DEBUG] Auth: Updating existing user %s info in PostgreSQL", account.AccUser)
		updates := map[string]interface{}{
			"BranchID":       account.BranchID,
			"DepID":          account.DepID,
			"PositionID":     account.PositionID,
			"GroupComID_acc": account.GroupComID_acc,
			"UkhID":          account.UkhID,
			"AccStatus":      account.AccStatus,
			"AccDuty":        account.AccDuty,
		}
		database.GetDB().Model(pgAccount).Updates(updates)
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

func (h *Handler) Me(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		shared.RespondUnauthorized(c, "unauthorized")
		return
	}

	// 1. ดึงข้อมูลจาก MySQL
	account, err := h.authRepo.FindByID(userID.(int))
	if err != nil {
		shared.RespondNotFound(c, "account not found")
		return
	}

	// 2. ดึงข้อมูลเสริมจาก PostgreSQL
	pgAccount, err := h.authRepo.FindPostgresAccount(account.AccUser)
	if err == nil && pgAccount != nil {
		account.RoleID = pgAccount.RoleID
		account.Role = pgAccount.Role
	}

	// Fetch menus for the user
	menus, _ := h.fetchUserMenus(account.AccUser)

	c.JSON(http.StatusOK, authdto.AuthResponse{
		Account: accountResponse(account),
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
			ID:            userMenu.Menu.ID,
			Name:          userMenu.Menu.Name,
			Code:          userMenu.Menu.Code,
			Path:          userMenu.Menu.Path,
			Icon:          userMenu.Menu.Icon,
			OrderNum:      userMenu.Menu.OrderNum,
			ParentID:      userMenu.Menu.ParentID,
			MenuLevel:     userMenu.Menu.MenuLevel,
			ShowInSidebar: userMenu.Menu.ShowInSidebar,
			IsActive:      userMenu.Menu.IsActive,
			Description:   userMenu.Menu.Description,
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
			AccID:           userID.(int),
			AccUser:         username.(string),
			AccFname:        asString(firstName),
			AccLname:        asString(lastName),
			AccStatus:       asString(status),
			AccDuty:         asString(duty),
			AccTel:          asString(tel),
			Email:           asString(email),
			Role:            asString(c.GetString("role")),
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

func accountResponse(account *accountentities.Account) authdto.AccountResponse {
	return authdto.AccountResponse{
		AccID:           account.AccID,
		AccUser:         account.AccUser,
		AccFname:        account.AccFname,
		AccLname:        account.AccLname,
		AccStatus:       account.AccStatus,
		AccDuty:         account.AccDuty,
		AccTel:          account.AccTel,
		Email:           account.Email,
		GroupComID_acc:  account.GroupComID_acc,
		BranchID:        account.BranchID,
		PositionID:      account.PositionID,
		DepID:           account.DepID,
		UkhID:           account.UkhID,
		IDCard:          account.IDCard,
		AccSex:          account.AccSex,
		PreName_acc:     account.PreName_acc,
		NickName_acc:    account.NickName_acc,
		AccLine:         account.AccLine,
		AccFacebook:     account.AccFacebook,
		AccPicShowName:  account.AccPicShowName,
		AccPicPath:      account.AccPicPath,
		AccAddress:      account.AccAddress,
		AccAddressNow:   account.AccAddressNow,
		AccStart:        account.AccStart,
		AccEnd:          account.AccEnd,
		OnOff:           account.OnOff,
		OffStatus:       account.OffStatus,
		Pdpa_acc:        account.PdpaAcc,
		Signature_acc:   account.SignatureAcc,
		BankID:          account.BankIDAcc,
		BankName:        account.BankNameAcc,
		Role:            getRoleName(account),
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
		AccID:           account.AccID,
		AccUser:         account.AccUser,
		AccFname:        account.AccFname,
		AccLname:        account.AccLname,
		AccStatus:       account.AccStatus,
		AccDuty:         account.AccDuty,
		AccTel:          account.AccTel,
		Email:           account.Email,
		GroupComID_acc:  account.GroupComID_acc,
		BranchID:        account.BranchID,
		PositionID:      account.PositionID,
		DepID:           account.DepID,
		UkhID:           account.UkhID,
		IDCard:          account.IDCard,
		AccSex:          account.AccSex,
		PreName_acc:     account.PreName_acc,
		NickName_acc:    account.NickName_acc,
		AccLine:         account.AccLine,
		AccFacebook:     account.AccFacebook,
		AccPicShowName:  account.AccPicShowName,
		AccPicPath:      account.AccPicPath,
		AccAddress:      account.AccAddress,
		AccAddressNow:   account.AccAddressNow,
		AccStart:        account.AccStart,
		AccEnd:          account.AccEnd,
		OnOff:           account.OnOff,
		OffStatus:       account.OffStatus,
		Pdpa_acc:        account.PdpaAcc,
		Signature_acc:   account.SignatureAcc,
		BankID:          account.BankIDAcc,
		BankName:        account.BankNameAcc,
		Role:            getRoleName(account),
	}
}
