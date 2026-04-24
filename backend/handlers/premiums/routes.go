package premiums

import (
	"sunshine/middleware"

	"github.com/gin-gonic/gin"
)

func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/premiums")
	routes.GET("/reports/overview", middleware.RequirePermission("premiums", "view"), handler.GetReportsOverview)
	routes.GET("", middleware.RequirePermission("premiums", "view"), handler.GetAllPremiums)
	routes.GET("/:id", middleware.RequirePermission("premiums", "view"), handler.GetPremiumByID)
	routes.POST("", middleware.RequirePermission("premiums", "create"), handler.CreatePremium)
	routes.PUT("/:id", middleware.RequirePermission("premiums", "update"), handler.UpdatePremium)
	routes.DELETE("/:id", middleware.RequirePermission("premiums", "delete"), handler.DeletePremium)
}
