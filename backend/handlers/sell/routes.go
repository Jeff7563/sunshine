package sell

import "github.com/gin-gonic/gin"

func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/sales")
	routes.GET("", handler.GetAllSales)
	routes.GET("/:id", handler.GetSaleByID)
	routes.POST("", handler.CreateSale)
	routes.PUT("/:id", handler.UpdateSale)
	routes.DELETE("/:id", handler.DeleteSale)
}
