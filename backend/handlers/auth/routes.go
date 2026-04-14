package auth

import "github.com/gin-gonic/gin"

func RegionsPublicRoutes(r *gin.Engine, handler *Handler) {
	auth := r.Group("/auth")
	auth.POST("/login", handler.Login)
	auth.POST("/refresh", handler.Refresh)
}

func RegionsProtectedRoutes(protected *gin.RouterGroup, handler *Handler) {
	protected.GET("/me", handler.Me)
	protected.GET("/auth/session", handler.Session)
	protected.POST("/auth/logout", handler.Logout)
}
