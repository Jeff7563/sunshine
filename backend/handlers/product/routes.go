package product

import "github.com/gin-gonic/gin"

func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/products")
	routes.GET("/types", handler.GetAllTypes)
	routes.GET("/types/:id", handler.GetTypeByID)
	routes.POST("/types", handler.CreateType)
	routes.PUT("/types/:id", handler.UpdateType)
	routes.DELETE("/types/:id", handler.DeleteType)
}
