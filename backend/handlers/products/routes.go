package products

import (
	"sunshine/middleware"

	"github.com/gin-gonic/gin"
)

func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/products")

	// Product Categories
	routes.GET("/categories", middleware.RequirePermission("products", "view"), handler.GetAllCategories)
	routes.GET("/categories/:id", middleware.RequirePermission("products", "view"), handler.GetCategoryByID)
	routes.POST("/categories", middleware.RequirePermission("products", "create"), handler.CreateCategory)
	routes.PUT("/categories/:id", middleware.RequirePermission("products", "update"), handler.UpdateCategory)
	routes.DELETE("/categories/:id", middleware.RequirePermission("products", "delete"), handler.DeleteCategory)

	// Product Brands
	routes.GET("/brands", middleware.RequirePermission("products", "view"), handler.GetAllBrands)
	routes.GET("/brands/:id", middleware.RequirePermission("products", "view"), handler.GetBrandByID)
	routes.POST("/brands", middleware.RequirePermission("products", "create"), handler.CreateBrand)
	routes.PUT("/brands/:id", middleware.RequirePermission("products", "update"), handler.UpdateBrand)
	routes.DELETE("/brands/:id", middleware.RequirePermission("products", "delete"), handler.DeleteBrand)

	// Product Groups
	routes.GET("/groups", middleware.RequirePermission("products", "view"), handler.GetAllGroups)
	routes.GET("/groups/:id", middleware.RequirePermission("products", "view"), handler.GetGroupByID)
	routes.POST("/groups", middleware.RequirePermission("products", "create"), handler.CreateGroup)
	routes.PUT("/groups/:id", middleware.RequirePermission("products", "update"), handler.UpdateGroup)
	routes.DELETE("/groups/:id", middleware.RequirePermission("products", "delete"), handler.DeleteGroup)

	// Product Models
	routes.GET("/models", middleware.RequirePermission("products", "view"), handler.GetAllModels)
	routes.GET("/models/:id", middleware.RequirePermission("products", "view"), handler.GetModelByID)
	routes.POST("/models", middleware.RequirePermission("products", "create"), handler.CreateModel)
	routes.PUT("/models/:id", middleware.RequirePermission("products", "update"), handler.UpdateModel)
	routes.DELETE("/models/:id", middleware.RequirePermission("products", "delete"), handler.DeleteModel)

	// Product Colors
	routes.GET("/colors", middleware.RequirePermission("products", "view"), handler.GetAllColors)
	routes.GET("/colors/:id", middleware.RequirePermission("products", "view"), handler.GetColorByID)
	routes.POST("/colors", middleware.RequirePermission("products", "create"), handler.CreateColor)
	routes.PUT("/colors/:id", middleware.RequirePermission("products", "update"), handler.UpdateColor)
	routes.DELETE("/colors/:id", middleware.RequirePermission("products", "delete"), handler.DeleteColor)
}
