package account

import (
	"sunshine/middleware"

	"github.com/gin-gonic/gin"
)

func RegionsRoutes(protected *gin.RouterGroup, handler *Handler) {
	protected.GET("/accounts", middleware.RequirePermission("permissions", "view"), handler.GetAllAccounts)
	protected.GET("/accounts/:id", middleware.RequirePermission("permissions", "view"), handler.GetAccountByID)
	protected.PUT("/accounts/:id/profile", middleware.RequirePermission("permissions", "update"), handler.UpdateProfile)
}
