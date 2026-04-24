package middleware

import (
	menurepo "sunshine/repositories/menu"
	menuservice "sunshine/services/menu"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
)

// RequireMenuPermissionAdmin อนุญาตเฉพาะผู้ใช้ที่มีสิทธิ์จัดการเมนู
func RequireMenuPermissionAdmin() gin.HandlerFunc {
	menuService := menuservice.NewMenuService(menurepo.NewMenuRepository())

	return func(c *gin.Context) {
		accUser, exists := c.Get("AccUser")
		if !exists {
			shared.RespondUnauthorized(c, "unauthorized")
			c.Abort()
			return
		}

		username, ok := accUser.(string)
		if !ok {
			shared.RespondUnauthorized(c, "unauthorized")
			c.Abort()
			return
		}

		allowed, err := menuService.CanManagePermissions(username)
		if err != nil {
			shared.RespondError(c, 500, "failed to verify permission access")
			c.Abort()
			return
		}

		if !allowed {
			shared.RespondForbidden(c, "forbidden")
			c.Abort()
			return
		}

		c.Next()
	}
}
