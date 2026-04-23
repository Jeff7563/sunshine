package motorcycles

import (
	"sunshine/middleware"

	"github.com/gin-gonic/gin"
)

// RegionsRoutes ลงทะเบียนเส้นทางทั้งหมดของมอเตอร์ไซค์
func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/motorcycles")

	// จัดการข้อมูลมอเตอร์ไซค์แบบ CRUD
	routes.GET("", middleware.RequirePermission("motorcycles", "view"), handler.GetAllMotorcycles)
	routes.GET("/:id", middleware.RequirePermission("motorcycles", "view"), handler.GetMotorcycleByID)
	routes.POST("", middleware.RequirePermission("motorcycles", "create"), handler.CreateMotorcycle)
	routes.PUT("/:id", middleware.RequirePermission("motorcycles", "update"), handler.UpdateMotorcycle)
	routes.DELETE("/:id", middleware.RequirePermission("motorcycles", "delete"), handler.DeleteMotorcycle)

	// จัดการข้อมูลยี่ห้อแบบ CRUD
	routes.GET("/brands", middleware.RequirePermission("motorcycles", "view"), handler.GetMotorcyclesBrands)
	routes.POST("/brands", middleware.RequirePermission("motorcycles", "create"), handler.CreateBrand)
	routes.PUT("/brands/:id", middleware.RequirePermission("motorcycles", "update"), handler.UpdateBrand)
	routes.DELETE("/brands/:id", middleware.RequirePermission("motorcycles", "delete"), handler.DeleteBrand)

	// จัดการข้อมูลประเภทแบบ CRUD
	routes.GET("/types", middleware.RequirePermission("motorcycles", "view"), handler.GetMotorcyclesTypes)
	routes.POST("/types", middleware.RequirePermission("motorcycles", "create"), handler.CreateType)
	routes.PUT("/types/:id", middleware.RequirePermission("motorcycles", "update"), handler.UpdateType)
	routes.DELETE("/types/:id", middleware.RequirePermission("motorcycles", "delete"), handler.DeleteType)

	// จัดการข้อมูลเกรดแบบ CRUD
	routes.GET("/grades", middleware.RequirePermission("motorcycles", "view"), handler.GetMotorcyclesGrades)
	routes.POST("/grades", middleware.RequirePermission("motorcycles", "create"), handler.CreateGrade)
	routes.PUT("/grades/:id", middleware.RequirePermission("motorcycles", "update"), handler.UpdateGrade)
	routes.DELETE("/grades/:id", middleware.RequirePermission("motorcycles", "delete"), handler.DeleteGrade)

	// จัดการข้อมูลสีแบบ CRUD
	routes.GET("/colers", middleware.RequirePermission("motorcycles", "view"), handler.GetMotorcyclesColers)
	routes.POST("/colers", middleware.RequirePermission("motorcycles", "create"), handler.CreateColer)
	routes.PUT("/colers/:id", middleware.RequirePermission("motorcycles", "update"), handler.UpdateColer)
	routes.DELETE("/colers/:id", middleware.RequirePermission("motorcycles", "delete"), handler.DeleteColer)

	// จัดการข้อมูลรุ่นแบบ CRUD
	routes.GET("/models", middleware.RequirePermission("motorcycles", "view"), handler.GetMotorcyclesModels)
	routes.POST("/models", middleware.RequirePermission("motorcycles", "create"), handler.CreateModel)
	routes.PUT("/models/:id", middleware.RequirePermission("motorcycles", "update"), handler.UpdateModel)
	routes.DELETE("/models/:id", middleware.RequirePermission("motorcycles", "delete"), handler.DeleteModel)
}

