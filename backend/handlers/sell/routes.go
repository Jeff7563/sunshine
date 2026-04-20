package sell

import (
	"sunshine/middleware"

	"github.com/gin-gonic/gin"
)

func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/sales")
	routes.GET("", middleware.RequirePermission("sales", "view"), handler.GetAllSales)
	routes.GET("/:id", middleware.RequirePermission("sales", "view"), handler.GetSaleByID)
	routes.POST("", middleware.RequirePermission("sales", "create"), handler.CreateSale)
	routes.PUT("/:id", middleware.RequirePermission("sales", "update"), handler.UpdateSale)
	routes.DELETE("/:id", middleware.RequirePermission("sales", "delete"), handler.DeleteSale)
}
