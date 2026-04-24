package middleware

import (
	"log"
	"strings"
	authservice "sunshine/services/auth"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
)

// AuthMiddleware ตรวจสอบ JWT token และเซ็ตข้อมูลผู้ใช้ลงใน context
// ใช้สำหรับป้องกัน routes ที่ต้องการการ authentication
func AuthMiddleware(jwtService *authservice.JWTService) gin.HandlerFunc {
	return func(c *gin.Context) {
		// ดึง Authorization header จาก request
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			log.Printf("[DEBUG] Auth: Missing Authorization header")
			shared.RespondUnauthorized(c, "authorization header required")
			c.Abort()
			return
		}

		// แยก token ออกจาก "Bearer " prefix
		tokenString := strings.TrimPrefix(authHeader, "Bearer ")
		if tokenString == authHeader {
			log.Printf("[DEBUG] Auth: Invalid Authorization format")
			shared.RespondUnauthorized(c, "invalid authorization format")
			c.Abort()
			return
		}

		// ตรวจสอบความถูกต้องของ token
		claims, err := jwtService.ValidateToken(tokenString)
		if err != nil {
			log.Printf("[DEBUG] Auth: Token validation failed: %v", err)
			shared.RespondUnauthorized(c, "invalid or expired token")
			c.Abort()
			return
		}

		log.Printf("[DEBUG] Auth: User %d (%s) authenticated successfully", claims.AccID, claims.AccUser)

		// เซ็ตข้อมูลผู้ใช้ลงใน context เพื่อให้ handlers อื่นใช้งานได้
		c.Set("user_id", claims.AccID)
		c.Set("username", claims.AccUser)
		c.Set("AccUser", claims.AccUser)
		c.Set("first_name", claims.AccFname)
		c.Set("last_name", claims.AccLname)
		c.Set("status", claims.AccStatus)
		c.Set("duty", claims.AccDuty)
		c.Set("tel", claims.AccTel)
		c.Set("email", claims.Email)
		c.Set("role", claims.Role)
		if claims.IssuedAt != nil {
			c.Set("issued_at", claims.IssuedAt.Time)
		}
		if claims.ExpiresAt != nil {
			c.Set("expires_at", claims.ExpiresAt.Time)
		}
		c.Next()
	}
}
