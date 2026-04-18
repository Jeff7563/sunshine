package account

import (
	"log"
	"net/http"
	"strconv"
	"sunshine/entities"
	"sunshine/repositories"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	accountRepo *repositories.AccountRepository
}

func NewHandler() *Handler {
	return &Handler{accountRepo: repositories.NewAccountRepository()}
}

func (h *Handler) GetAllAccounts(c *gin.Context) {
	accounts, err := h.accountRepo.GetAllAccounts()
	if err != nil {
		log.Printf("GetAllAccounts error: %v", err)
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to retrieve accounts"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"accounts": accounts, "total": len(accounts)})
}

func (h *Handler) GetAccountByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: "invalid account ID"})
		return
	}

	account, err := h.accountRepo.GetAccountByID(id)
	if err != nil {
		log.Printf("GetAccountByID error for id=%d: %v", id, err)
		c.JSON(http.StatusNotFound, entities.ErrorResponse{Error: "account not found"})
		return
	}

	c.JSON(http.StatusOK, account)
}

type UpdateProfileRequest struct {
	Tel        string `json:"tel"`
	Email      string `json:"email"`
	Line       string `json:"line"`
	Facebook   string `json:"facebook"`
	NickName   string `json:"nick_name"`
	Address    string `json:"address"`
	AddressNow string `json:"address_now"`
}

func (h *Handler) UpdateProfile(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: "invalid account ID"})
		return
	}

	// ตรวจสอบว่า user ที่ login อยู่ตรงกับ id ที่แก้ไข (ป้องกัน IDOR)
	requestingUserID, exists := c.Get("user_id")
	if !exists || requestingUserID.(int) != id {
		c.JSON(http.StatusForbidden, entities.ErrorResponse{Error: "forbidden"})
		return
	}

	var req UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{Error: err.Error()})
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
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to update profile"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "profile updated successfully"})
}
