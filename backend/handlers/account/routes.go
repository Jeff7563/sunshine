package account

import (
	"sunshine/middleware"

	"github.com/gin-gonic/gin"
)

func RegionsRoutes(protected *gin.RouterGroup, handler *Handler, roleHandler *RoleHandler) {
	// Account Routes
	protected.GET("/accounts", middleware.RequirePermission("permissions", "view"), handler.GetAllAccounts)
	protected.GET("/accounts/:id", middleware.RequirePermission("permissions", "view"), handler.GetAccountByID)
	protected.POST("/accounts", middleware.RequirePermission("permissions", "create"), handler.CreateAccount)
	protected.PUT("/accounts/:id/profile", middleware.RequirePermission("permissions", "update"), handler.UpdateProfile)
	protected.PUT("/accounts/:id/role", middleware.RequirePermission("permissions", "approve"), handler.UpdateRole)
	protected.DELETE("/accounts/:id", middleware.RequirePermission("permissions", "delete"), handler.DeleteAccount)

	// Role Routes
	roles := protected.Group("/roles")
	{
		roles.GET("", middleware.RequirePermission("permissions", "view"), roleHandler.GetAllRoles)
		roles.GET("/:id", middleware.RequirePermission("permissions", "view"), roleHandler.GetRoleByID)
		roles.POST("", middleware.RequirePermission("permissions", "create"), roleHandler.CreateRole)
		roles.PUT("/:id", middleware.RequirePermission("permissions", "update"), roleHandler.UpdateRole)
		roles.DELETE("/:id", middleware.RequirePermission("permissions", "delete"), roleHandler.DeleteRole)
	}
}
