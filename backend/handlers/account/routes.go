package account

import (
	"sunshine/middleware"

	"github.com/gin-gonic/gin"
)

func RegionsRoutes(protected *gin.RouterGroup, handler *Handler) {
	protected.GET("/accounts", middleware.RequirePermission("accounts", "view"), handler.GetAllAccounts)
	protected.GET("/accounts/:id", middleware.RequirePermission("accounts", "view"), handler.GetAccountByID)
	protected.PUT("/accounts/:id/profile", middleware.RequirePermission("accounts", "update"), handler.UpdateProfile)
}
