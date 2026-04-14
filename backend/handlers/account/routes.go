package account

import "github.com/gin-gonic/gin"

func RegionsRoutes(protected *gin.RouterGroup, handler *Handler) {
	protected.GET("/accounts", handler.GetAllAccounts)
	protected.GET("/accounts/:id", handler.GetAccountByID)
}
