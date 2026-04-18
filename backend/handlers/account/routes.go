package account

import (
	"github.com/gin-gonic/gin"
	"sunshine/middleware"
)

func RegionsRoutes(protected *gin.RouterGroup, handler *Handler) {
	protected.GET("/accounts", middleware.RequirePermission("accounts", "view"), handler.GetAllAccounts)
	protected.GET("/accounts/:id", middleware.RequirePermission("accounts", "view"), handler.GetAccountByID)
	protected.PUT("/accounts/:id/profile", middleware.RequirePermission("accounts", "update"), handler.UpdateProfile)
}
