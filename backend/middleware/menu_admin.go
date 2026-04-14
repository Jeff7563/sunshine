package middleware

import (
	"net/http"
	"sunshine/database"
	"sunshine/entities"
	accountentities "sunshine/entities/accounts"

	"github.com/gin-gonic/gin"
)

const menuPermissionAdminCode = "menus.permissions"

// RequireMenuPermissionAdmin อนุญาตเฉพาะผู้ใช้ที่มีสิทธิ์จัดการเมนู
func RequireMenuPermissionAdmin() gin.HandlerFunc {
	return func(c *gin.Context) {
		username, exists := c.Get("username")
		if !exists {
			c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
			c.Abort()
			return
		}

		accUser, ok := username.(string)
		if !ok {
			c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
			c.Abort()
			return
		}

		var count int64
		err := database.GetDB().
			Model(&accountentities.MenuPermission{}).
			Where("acc_user = ? AND menu_code = ? AND can_view = ? AND (can_create = ? OR can_update = ?)",
				accUser, menuPermissionAdminCode, true, true, true).
			Count(&count).Error
		if err != nil {
			c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to verify permission"})
			c.Abort()
			return
		}

		if count == 0 {
			c.JSON(http.StatusForbidden, entities.ErrorResponse{Error: "forbidden"})
			c.Abort()
			return
		}

		c.Next()
	}
}
