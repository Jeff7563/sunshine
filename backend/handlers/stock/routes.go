package stock

import "github.com/gin-gonic/gin"

func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/stock")

	routes.GET("/branches", handler.GetAllBranches)
	routes.GET("/branches/:id", handler.GetBranchByID)
	routes.POST("/branches", handler.CreateBranch)
	routes.PUT("/branches/:id", handler.UpdateBranch)
	routes.DELETE("/branches/:id", handler.DeleteBranch)

	routes.GET("/warehouses", handler.GetAllWarehouses)
	routes.GET("/warehouses/:id", handler.GetWarehouseByID)
	routes.POST("/warehouses", handler.CreateWarehouse)
	routes.PUT("/warehouses/:id", handler.UpdateWarehouse)
	routes.DELETE("/warehouses/:id", handler.DeleteWarehouse)

	routes.GET("/items", handler.GetAllStockItems)
	routes.GET("/items/:id", handler.GetStockItemByID)
	routes.POST("/items", handler.CreateStockItem)
	routes.PUT("/items/:id", handler.UpdateStockItem)
	routes.DELETE("/items/:id", handler.DeleteStockItem)
}
