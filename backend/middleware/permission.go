package middleware

import (
	"log"
	"net/http"
	"sunshine/entities"
	"sunshine/repositories"
	"sunshine/services"
	
	"github.com/gin-gonic/gin"
)

// RequirePermission ตรวจสอบสิทธิ์การเข้าถึงเมนูและการดำเนินการ
// ใช้ร่วมกับ middleware.AuthMiddleware เพื่อตรวจสอบว่าผู้ใช้มีสิทธิ์ทำ action บน menu ที่กำหนดหรือไม่
// Parameters:
//   - menuCode: รหัสเมนูที่ต้องการตรวจสอบ (เช่น "motorcycles", "sales")
//   - action: การกระทำที่ต้องการ (view, create, update, delete, export, print, approve)
//
// Returns:
//   - 401 Unauthorized: ไม่ได้ login หรือ token ไม่ถูกต้อง
//   - 403 Forbidden: login แล้วแต่ไม่มีสิทธิ์ทำ action นี้
//   - 500 Internal Server Error: เกิดข้อผิดพลาดในการตรวจสอบสิทธิ์
func RequirePermission(menuCode, action string) gin.HandlerFunc {
	menuService := services.NewMenuService(repositories.NewMenuRepository())

	return func(c *gin.Context) {
		// ดึงข้อมูลผู้ใช้จาก context (ถูกตั้งค่าโดย AuthMiddleware)
		accUser, exists := c.Get("AccUser")
		if !exists {
			log.Printf("[DEBUG] Permission: AccUser not found in context for %s %s", menuCode, action)
			c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
			c.Abort()
			return
		}

		// ตรวจสอบว่าเป็น string
		username, ok := accUser.(string)
		if !ok {
			c.JSON(http.StatusUnauthorized, entities.ErrorResponse{Error: "unauthorized"})
			c.Abort()
			return
		}

		// ตรวจสอบสิทธิ์จากฐานข้อมูล
		hasAccess, err := menuService.HasAccess(username, menuCode, action)
		if err != nil {
			c.JSON(http.StatusInternalServerError, entities.ErrorResponse{Error: "failed to verify permission"})
			c.Abort()
			return
		}

		// ถ้าไม่มีสิทธิ์ ส่ง 403 Forbidden
		if !hasAccess {
			c.JSON(http.StatusForbidden, entities.ErrorResponse{Error: "forbidden"})
			c.Abort()
			return
		}

		// มีสิทธิ์ ให้ดำเนินการต่อ
		c.Next()
	}
}
