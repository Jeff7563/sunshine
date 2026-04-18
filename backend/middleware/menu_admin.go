package middleware

import (
	"net/http"
	"sunshine/entities"
	"sunshine/repositories"
	"sunshine/services"

	"github.com/gin-gonic/gin"
)

// RequireMenuPermissionAdmin อนุญาตเฉพาะผู้ใช้ที่มีสิทธิ์จัดการเมนู
func RequireMenuPermissionAdmin() gin.HandlerFunc {
	menuService := services.NewMenuService(repositories.NewMenuRepository())

	return func(c *gin.Context) {
		accUser, exists := c.Get("AccUser")
		if !exists {
			c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
			c.Abort()
			return
		}

		username, ok := accUser.(string)
		if !ok {
			c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
			c.Abort()
			return
		}

		allowed, err := menuService.CanManagePermissions(username)
		if err != nil {
			c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to verify permission access"})
			c.Abort()
			return
		}

		if !allowed {
			c.JSON(http.StatusForbidden, entities.ErrorResponse{Error: "forbidden"})
			c.Abort()
			return
		}

		c.Next()
	}
}
