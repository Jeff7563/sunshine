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
