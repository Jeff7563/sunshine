package handlers

import (
	"log"
	"net/http"
	"strconv"
	"sunshine/entities"
	"sunshine/repositories"

	"github.com/gin-gonic/gin"
)

// AccountHandler จัดการ HTTP requests ที่เกี่ยวข้องกับ account
type AccountHandler struct {
	accountRepo *repositories.AccountRepository
}

// NewAccountHandler สร้าง AccountHandler ใหม่
func NewAccountHandler() *AccountHandler {
	return &AccountHandler{
		accountRepo: repositories.NewAccountRepository(),
	}
}

// GetAllAccounts จัดการ GET /accounts - ดึงรายการ account ทั้งหมด
func (h *AccountHandler) GetAllAccounts(c *gin.Context) {
	// ดึงข้อมูล accounts จากฐานข้อมูล
	accounts, err := h.accountRepo.GetAllAccounts()
	if err != nil {
		log.Printf("GetAllAccounts error: %v", err)
		c.JSON(http.StatusInternalServerError, entities.ErrorResponse{
			Error: "failed to retrieve accounts",
		})
		return
	}

	// ส่งข้อมูลกลับไปพร้อมจำนวนทั้งหมด
	c.JSON(http.StatusOK, gin.H{
		"accounts": accounts,
		"total":    len(accounts),
	})
}

// GetAccountByID จัดการ GET /accounts/:id - ดึงข้อมูล account ตาม ID
func (h *AccountHandler) GetAccountByID(c *gin.Context) {
	// แปลง ID จาก string เป็น int
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, entities.ErrorResponse{
			Error: "invalid account ID",
		})
		return
	}

	// ดึงข้อมูล account จากฐานข้อมูล
	account, err := h.accountRepo.GetAccountByID(id)
	if err != nil {
		log.Printf("GetAccountByID error for id=%d: %v", id, err)
		c.JSON(http.StatusNotFound, entities.ErrorResponse{
			Error: "account not found",
		})
		return
	}

	// ส่งข้อมูล account กลับไป
	c.JSON(http.StatusOK, account)
}
