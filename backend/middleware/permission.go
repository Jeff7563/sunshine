package middleware

import (
	"net/http"
	"sunshine/entities"
	"sunshine/repositories"
	"sunshine/services"

	"github.com/gin-gonic/gin"
)

// RequirePermission ตรวจสอบสิทธิ์การเข้าถึงเมนูและการดำเนินการ
func RequirePermission(menuCode, action string) gin.HandlerFunc {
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

		hasAccess, err := menuService.HasAccess(username, menuCode, action)
		if err != nil {
			c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to verify permission"})
			c.Abort()
			return
		}

		if !hasAccess {
			c.JSON(http.StatusForbidden, entities.ErrorResponse{Error: "forbidden"})
			c.Abort()
			return
		}

		c.Next()
	}
}
