package account

import (
	"log"
	"net/http"
	"strconv"
	accountdto "sunshine/dto/account"
	accountentities "sunshine/entities/accounts"
	accountrepo "sunshine/repositories/account"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	accountRepo *accountrepo.AccountRepository
}

func NewHandler() *Handler {
	return &Handler{accountRepo: accountrepo.NewAccountRepository()}
}

func (h *Handler) GetAllAccounts(c *gin.Context) {
	accounts, err := h.accountRepo.GetAllAccounts()
	if err != nil {
		log.Printf("GetAllAccounts error: %v", err)
		shared.RespondError(c, http.StatusInternalServerError, "failed to retrieve accounts")
		return
	}

	shared.RespondOK(c, gin.H{"accounts": accounts, "total": len(accounts)})
}

func (h *Handler) GetAccountByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondError(c, http.StatusBadRequest, "invalid account ID")
		return
	}

	account, err := h.accountRepo.GetAccountByID(id)
	if err != nil {
		log.Printf("GetAccountByID error for id=%d: %v", id, err)
		shared.RespondNotFound(c, "account not found")
		return
	}

	shared.RespondOK(c, account)
}

func (h *Handler) CreateAccount(c *gin.Context) {
	var account accountentities.Account
	if err := c.ShouldBindJSON(&account); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	if err := h.accountRepo.CreateAccount(&account); err != nil {
		log.Printf("CreateAccount error: %v", err)
		shared.RespondError(c, http.StatusInternalServerError, "failed to create account")
		return
	}

	shared.RespondCreated(c, account)
}

func (h *Handler) UpdateProfile(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondError(c, http.StatusBadRequest, "invalid account ID")
		return
	}

	// ตรวจสอบว่า user ที่ login อยู่ตรงกับ id ที่แก้ไข (ป้องกัน IDOR)
	requestingUserID, exists := c.Get("user_id")
	if !exists || requestingUserID.(int) != id {
		shared.RespondForbidden(c, "forbidden")
		return
	}

	var req accountdto.UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	updates := map[string]interface{}{
		"AccTel":        req.Tel,
		"Email":         req.Email,
		"AccLine":       req.Line,
		"AccFacebook":   req.Facebook,
		"NickName_acc":  req.NickName,
		"AccAddress":    req.Address,
		"AccAddressNow": req.AddressNow,
	}

	if err := h.accountRepo.UpdateAccountProfile(id, updates); err != nil {
		log.Printf("UpdateProfile error for id=%d: %v", id, err)
		shared.RespondError(c, http.StatusInternalServerError, "failed to update profile")
		return
	}

	shared.RespondSuccess(c, "profile updated successfully")
}

// UpdateRole รับ JSON role_id เพื่อเปลี่ยนบทบาทของพนักงานคนนั้นๆ
func (h *Handler) UpdateRole(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))

	var req accountdto.UpdateRoleRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	if err := h.accountRepo.UpdateAccountRole(id, req.RoleID); err != nil {
		log.Printf("UpdateRole error: %v", err)
		shared.RespondError(c, http.StatusInternalServerError, "failed to update role")
		return
	}

	shared.RespondSuccess(c, "role updated successfully")
}

func (h *Handler) DeleteAccount(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondError(c, http.StatusBadRequest, "invalid account ID")
		return
	}

	if err := h.accountRepo.DeleteAccount(id); err != nil {
		log.Printf("DeleteAccount error for id=%d: %v", id, err)
		shared.RespondError(c, http.StatusInternalServerError, "failed to delete account")
		return
	}

	shared.RespondSuccess(c, "account deleted successfully")
}
