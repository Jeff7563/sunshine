package product

import (
	"github.com/gin-gonic/gin"
	"sunshine/middleware"
)

func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/products")
	routes.GET("/types", middleware.RequirePermission("products", "view"), handler.GetAllTypes)
	routes.GET("/types/:id", middleware.RequirePermission("products", "view"), handler.GetTypeByID)
	routes.POST("/types", middleware.RequirePermission("products", "create"), handler.CreateType)
	routes.PUT("/types/:id", middleware.RequirePermission("products", "update"), handler.UpdateType)
	routes.DELETE("/types/:id", middleware.RequirePermission("products", "delete"), handler.DeleteType)
}
