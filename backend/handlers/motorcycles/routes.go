package motorcycles

import "github.com/gin-gonic/gin"

// RegionsRoutes ลงทะเบียนเส้นทางทั้งหมดของมอเตอร์ไซค์
func RegionsRoutes(protected *gin.RouterGroup) {
	handler := NewHandler()
	routes := protected.Group("/motorcycles")

	// จัดการข้อมูลมอเตอร์ไซค์แบบ CRUD
	routes.GET("", handler.GetAllMotorcycles)
	routes.GET("/:id", handler.GetMotorcycleByID)
	routes.POST("", handler.CreateMotorcycle)
	routes.PUT("/:id", handler.UpdateMotorcycle)
	routes.DELETE("/:id", handler.DeleteMotorcycle)

	// จัดการข้อมูลยี่ห้อแบบ CRUD
	routes.GET("/brands", handler.GetMotorcyclesBrands)
	routes.POST("/brands", handler.CreateBrand)
	routes.PUT("/brands/:id", handler.UpdateBrand)
	routes.DELETE("/brands/:id", handler.DeleteBrand)

	// จัดการข้อมูลประเภทแบบ CRUD
	routes.GET("/types", handler.GetMotorcyclesTypes)
	routes.POST("/types", handler.CreateType)
	routes.PUT("/types/:id", handler.UpdateType)
	routes.DELETE("/types/:id", handler.DeleteType)

	// จัดการข้อมูลเกรดแบบ CRUD
	routes.GET("/grades", handler.GetMotorcyclesGrades)
	routes.POST("/grades", handler.CreateGrade)
	routes.PUT("/grades/:id", handler.UpdateGrade)
	routes.DELETE("/grades/:id", handler.DeleteGrade)

	// จัดการข้อมูลสีแบบ CRUD
	routes.GET("/colers", handler.GetMotorcyclesColers)
	routes.POST("/colers", handler.CreateColer)
	routes.PUT("/colers/:id", handler.UpdateColer)
	routes.DELETE("/colers/:id", handler.DeleteColer)

	// จัดการข้อมูลรุ่นแบบ CRUD
	routes.GET("/models", handler.GetMotorcyclesModels)
	routes.POST("/models", handler.CreateModel)
	routes.PUT("/models/:id", handler.UpdateModel)
	routes.DELETE("/models/:id", handler.DeleteModel)
}
