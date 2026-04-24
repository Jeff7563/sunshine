package insurance

import (
	"sunshine/middleware"

	"github.com/gin-gonic/gin"
)

func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/insurance")

	routes.GET("", middleware.RequirePermission("insurance", "view"), handler.GetAllInsurances)
	routes.GET("/companies", middleware.RequirePermission("insurance", "view"), handler.GetAllCompanies)
	routes.GET("/companies/:id", middleware.RequirePermission("insurance", "view"), handler.GetCompanyByID)
	routes.POST("/companies", middleware.RequirePermission("insurance", "create"), handler.CreateCompany)
	routes.PUT("/companies/:id", middleware.RequirePermission("insurance", "update"), handler.UpdateCompany)
	routes.DELETE("/companies/:id", middleware.RequirePermission("insurance", "delete"), handler.DeleteCompany)

	routes.GET("/types", middleware.RequirePermission("insurance", "view"), handler.GetAllTypes)
	routes.GET("/types/:id", middleware.RequirePermission("insurance", "view"), handler.GetTypeByID)
	routes.POST("/types", middleware.RequirePermission("insurance", "create"), handler.CreateType)
	routes.PUT("/types/:id", middleware.RequirePermission("insurance", "update"), handler.UpdateType)
	routes.DELETE("/types/:id", middleware.RequirePermission("insurance", "delete"), handler.DeleteType)

	routes.POST("", middleware.RequirePermission("insurance", "create"), handler.CreateInsurance)
	routes.GET("/:id", middleware.RequirePermission("insurance", "view"), handler.GetInsuranceByID)
	routes.PUT("/:id", middleware.RequirePermission("insurance", "update"), handler.UpdateInsurance)
	routes.DELETE("/:id", middleware.RequirePermission("insurance", "delete"), handler.DeleteInsurance)
}
