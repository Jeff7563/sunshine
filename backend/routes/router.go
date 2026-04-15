package routes

import (
	accounthandler "sunshine/handlers/account"
	authhandler "sunshine/handlers/auth"
	menuhandler "sunshine/handlers/menu"
	"sunshine/handlers/motorcycles"
	premiumhandler "sunshine/handlers/premiums"
	producthandler "sunshine/handlers/product"
	sellhandler "sunshine/handlers/sell"
	stockhandler "sunshine/handlers/stock"
	"sunshine/middleware"
	"sunshine/services"

	"github.com/gin-gonic/gin"
)

// Regions ลงทะเบียนเส้นทางทั้งหมดของ backend
func Regions(r *gin.Engine, jwtService *services.JWTService) {
	authHandler := authhandler.NewHandler(jwtService)
	accountHandler := accounthandler.NewHandler()
	menuHandler := menuhandler.NewHandler()

	authhandler.RegionsPublicRoutes(r, authHandler)

	protected := r.Group("/")
	protected.Use(middleware.AuthMiddleware(jwtService))
	permissionProtected := r.Group("/")
	permissionProtected.Use(middleware.AuthMiddleware(jwtService), middleware.RequireMenuPermissionAdmin())

	authhandler.RegionsProtectedRoutes(protected, authHandler)
	accounthandler.RegionsRoutes(protected, accountHandler)
	menuhandler.RegionsMenuRoutes(protected, menuHandler)
	menuhandler.RegionsPermissionRoutes(permissionProtected, menuHandler)
	motorcycles.RegionsRoutes(protected)
	premiumhandler.RegionsRoutes(protected)
	producthandler.RegionsRoutes(protected)
	sellhandler.RegionsRoutes(protected)
	stockhandler.RegionsRoutes(protected)
}
