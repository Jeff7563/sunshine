package auth

import (
	"sunshine/middleware"
	"time"

	"github.com/gin-gonic/gin"
)

func RegionsPublicRoutes(r *gin.Engine, handler *Handler) {
	auth := r.Group("/auth")

	// Rate limiting: 10 requests per minute for login/refresh
	rateLimiter := middleware.RateLimitMiddleware(10, time.Minute)

	auth.POST("/login-intranet", rateLimiter, handler.LoginIntranet)
	auth.POST("/refresh", rateLimiter, handler.Refresh)
}

func RegionsProtectedRoutes(protected *gin.RouterGroup, handler *Handler) {
	protected.GET("/me", handler.Me)
	protected.GET("/auth/session", handler.Session)
	protected.POST("/auth/logout", handler.Logout)
}
