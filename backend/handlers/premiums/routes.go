package premiums

import "github.com/gin-gonic/gin"

func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/premiums")
	routes.GET("/reports/overview", handler.GetReportsOverview)
	routes.GET("", handler.GetAllPremiums)
	routes.GET("/:id", handler.GetPremiumByID)
	routes.POST("", handler.CreatePremium)
	routes.PUT("/:id", handler.UpdatePremium)
	routes.DELETE("/:id", handler.DeletePremium)
}
