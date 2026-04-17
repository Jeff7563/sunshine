package menu

import "github.com/gin-gonic/gin"

func RegionsMenuRoutes(protected *gin.RouterGroup, handler *Handler) {
	protected.GET("/menus/me", handler.GetMyMenus)
	protected.GET("/menus/check/permission-admin", handler.CheckPermissionAdminAccess)
	protected.GET("/menus/check/:code", handler.CheckMyMenuAccess)
	protected.POST("/menus/seed", handler.SeedDefaultData)
}

func RegionsPermissionRoutes(protected *gin.RouterGroup, handler *Handler) {
	perms := protected.Group("/permissions")
	perms.GET("/menus", handler.GetAllMenus)
	perms.POST("/menus", handler.CreateMenu)
	perms.PUT("/menus/:id", handler.UpdateMenu)
	perms.DELETE("/menus/:id", handler.DeleteMenu)
	perms.GET("/accounts", handler.GetAllAccounts)
	perms.GET("/accounts/:accUser", handler.GetAccountPermissions)
	perms.POST("/accounts/permissions", handler.SetAccountPermissions)
}
