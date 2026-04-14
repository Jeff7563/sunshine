package middleware

import (
	"net/http"
	"sunshine/database"
	"sunshine/entities"
	accountentities "sunshine/entities/accounts"

	"github.com/gin-gonic/gin"
)

const menuPermissionAdminCode = "permissions"

// RequireMenuPermissionAdmin อนุญาตเฉพาะผู้ใช้ที่มีสิทธิ์จัดการเมนู
func RequireMenuPermissionAdmin() gin.HandlerFunc {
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

		// ตรวจสอบว่าผู้ใช้มีสิทธิ์ในเมนู "permissions" และสามารถ view + (create หรือ update) ได้
		var menu accountentities.Menu
		if err := database.GetDB().Where("code = ? AND is_active = ?", menuPermissionAdminCode, true).First(&menu).Error; err != nil {
			c.JSON(http.StatusForbidden, entities.ErrorResponse{Error: "permission menu not found"})
			c.Abort()
			return
		}

		var userMenu accountentities.UserMenu
		err := database.GetDB().
			Where("acc_user = ? AND menu_id = ? AND is_active = ? AND can_view = ? AND (can_create = ? OR can_update = ?)",
				username, menu.ID, true, true, true, true).
			First(&userMenu).Error
		if err != nil {
			c.JSON(http.StatusForbidden, entities.ErrorResponse{Error: "forbidden"})
			c.Abort()
			return
		}

		c.Next()
	}
}
