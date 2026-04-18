package stock

import (
	"sunshine/middleware"

	"github.com/gin-gonic/gin"
)

func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/stock")

	routes.GET("/branches", middleware.RequirePermission("stock", "view"), handler.GetAllBranches)
	routes.GET("/branches/:id", middleware.RequirePermission("stock", "view"), handler.GetBranchByID)
	routes.POST("/branches", middleware.RequirePermission("stock", "create"), handler.CreateBranch)
	routes.PUT("/branches/:id", middleware.RequirePermission("stock", "update"), handler.UpdateBranch)
	routes.DELETE("/branches/:id", middleware.RequirePermission("stock", "delete"), handler.DeleteBranch)

	routes.GET("/warehouses", middleware.RequirePermission("stock", "view"), handler.GetAllWarehouses)
	routes.GET("/warehouses/:id", middleware.RequirePermission("stock", "view"), handler.GetWarehouseByID)
	routes.POST("/warehouses", middleware.RequirePermission("stock", "create"), handler.CreateWarehouse)
	routes.PUT("/warehouses/:id", middleware.RequirePermission("stock", "update"), handler.UpdateWarehouse)
	routes.DELETE("/warehouses/:id", middleware.RequirePermission("stock", "delete"), handler.DeleteWarehouse)

	routes.GET("/items", middleware.RequirePermission("stock", "view"), handler.GetAllStockItems)
	routes.GET("/items/:id", middleware.RequirePermission("stock", "view"), handler.GetStockItemByID)
	routes.POST("/items", middleware.RequirePermission("stock", "create"), handler.CreateStockItem)
	routes.PUT("/items/:id", middleware.RequirePermission("stock", "update"), handler.UpdateStockItem)
	routes.DELETE("/items/:id", middleware.RequirePermission("stock", "delete"), handler.DeleteStockItem)
}
