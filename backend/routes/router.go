package routes

import (
	accounthandler "sunshine/handlers/account"
	authhandler "sunshine/handlers/auth"
	insurancehandler "sunshine/handlers/insurance"
	menuhandler "sunshine/handlers/menu"
	premiumhandler "sunshine/handlers/premiums"
	productshandler "sunshine/handlers/products"
	sellhandler "sunshine/handlers/sell"
	stockhandler "sunshine/handlers/stock"
	"sunshine/middleware"
	authservice "sunshine/services/auth"

	"github.com/gin-gonic/gin"
)

// Regions ลงทะเบียนเส้นทางทั้งหมดของ backend
func Regions(r *gin.Engine, jwtService *authservice.JWTService) {
	menuHandler := menuhandler.NewHandler()
	authHandler := authhandler.NewHandler(jwtService, menuHandler.GetService())
	accountHandler := accounthandler.NewHandler()
	roleHandler := accounthandler.NewRoleHandler()

	authhandler.RegionsPublicRoutes(r, authHandler)

	protected := r.Group("/")
	protected.Use(middleware.AuthMiddleware(jwtService))
	permissionProtected := r.Group("/")
	permissionProtected.Use(middleware.AuthMiddleware(jwtService), middleware.RequireMenuPermissionAdmin())

	authhandler.RegionsProtectedRoutes(protected, authHandler)
	accounthandler.RegionsRoutes(protected, accountHandler, roleHandler)
	menuhandler.RegionsMenuRoutes(protected, menuHandler)
	menuhandler.RegionsPermissionRoutes(permissionProtected, menuHandler)
	insurancehandler.RegionsRoutes(protected)
	premiumhandler.RegionsRoutes(protected)
	productshandler.RegionsRoutes(protected)
	sellhandler.RegionsRoutes(protected)
	stockhandler.RegionsRoutes(protected)
}
