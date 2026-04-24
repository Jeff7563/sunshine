package middleware

import (
	"log"
	menurepo "sunshine/repositories/menu"
	menuservice "sunshine/services/menu"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
)

// RequirePermission ตรวจสอบสิทธิ์การเข้าถึงเมนูและการดำเนินการ
// ใช้ร่วมกับ middleware.AuthMiddleware เพื่อตรวจสอบว่าผู้ใช้มีสิทธิ์ทำ action บน menu ที่กำหนดหรือไม่
// Parameters:
//   - menuCode: รหัสเมนูที่ต้องการตรวจสอบ (เช่น "products", "sales")
//   - action: การกระทำที่ต้องการ (view, create, update, delete, export, print, approve)
//
// Returns:
//   - 401 Unauthorized: ไม่ได้ login หรือ token ไม่ถูกต้อง
//   - 403 Forbidden: login แล้วแต่ไม่มีสิทธิ์ทำ action นี้
//   - 500 Internal Server Error: เกิดข้อผิดพลาดในการตรวจสอบสิทธิ์
func RequirePermission(menuCode, action string) gin.HandlerFunc {
	menuService := menuservice.NewMenuService(menurepo.NewMenuRepository())

	return func(c *gin.Context) {
		// ดึงข้อมูลผู้ใช้จาก context (ถูกตั้งค่าโดย AuthMiddleware)
		status, _ := c.Get("status")
		if status == "Admin" {
			log.Printf("[DEBUG] Permission: Admin user detected, bypassing check for %s %s", menuCode, action)
			c.Next()
			return
		}

		accUser, exists := c.Get("AccUser")
		if !exists {
			log.Printf("[DEBUG] Permission: AccUser not found in context for %s %s", menuCode, action)
			shared.RespondUnauthorized(c, "unauthorized")
			c.Abort()
			return
		}

		// ตรวจสอบว่าเป็น string
		username, ok := accUser.(string)
		if !ok {
			shared.RespondUnauthorized(c, "unauthorized")
			c.Abort()
			return
		}

		// ตรวจสอบสิทธิ์จากฐานข้อมูล
		hasAccess, err := menuService.HasAccess(username, menuCode, action)
		if err != nil {
			shared.RespondError(c, 500, "failed to verify permission")
			c.Abort()
			return
		}

		// ถ้าไม่มีสิทธิ์ ส่ง 403 Forbidden
		if !hasAccess {
			shared.RespondForbidden(c, "forbidden")
			c.Abort()
			return
		}

		// มีสิทธิ์ ให้ดำเนินการต่อ
		c.Next()
	}
}
