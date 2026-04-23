package test

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"sunshine/middleware"
	menurepo "sunshine/repositories/menu"
	menuservice "sunshine/services/menu"

	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
)

// TestPermissionMiddleware_Unauthorized ทดสอบกรณีไม่มี token
func TestPermissionMiddleware_Unauthorized(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()

	// เส้นทางที่ต้องการสิทธิ์ view motorcycles
	router.GET("/motorcycles", middleware.RequirePermission("motorcycles", "view"), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "success"})
	})

	// ส่ง request โดยไม่มี AccUser ใน context
	req, _ := http.NewRequest("GET", "/motorcycles", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	// ควรได้ 401 Unauthorized
	assert.Equal(t, http.StatusUnauthorized, w.Code)
	assert.Contains(t, w.Body.String(), "unauthorized")
}

// TestPermissionMiddleware_Forbidden ทดสอบกรณีไม่มีสิทธิ์
func TestPermissionMiddleware_Forbidden(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()

	// Mock middleware ที่ set AccUser แต่ไม่มีสิทธิ์
	router.Use(func(c *gin.Context) {
		c.Set("AccUser", "test_user_no_permission")
		c.Next()
	})

	router.GET("/motorcycles", middleware.RequirePermission("motorcycles", "create"), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "success"})
	})

	req, _ := http.NewRequest("GET", "/motorcycles", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	// ควรได้ 403 Forbidden (เพราะ test_user_no_permission ไม่มีสิทธิ์ในฐานข้อมูล)
	assert.Equal(t, http.StatusForbidden, w.Code)
	assert.Contains(t, w.Body.String(), "forbidden")
}

// TestPermissionMiddleware_Success ทดสอบกรณีมีสิทธิ์
// หมายเหตุ: ต้องมี user ที่มีสิทธิ์ในฐานข้อมูลจริงๆ
func TestPermissionMiddleware_Success(t *testing.T) {
	t.Skip("Skip: ต้องเตรียม database และ user ที่มีสิทธิ์ก่อน")

	gin.SetMode(gin.TestMode)
	router := gin.New()

	// Mock middleware ที่ set AccUser ที่มีสิทธิ์
	router.Use(func(c *gin.Context) {
		c.Set("AccUser", "admin") // สมมติว่า admin มีสิทธิ์ทุกอย่าง
		c.Next()
	})

	router.GET("/motorcycles", middleware.RequirePermission("motorcycles", "view"), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "success"})
	})

	req, _ := http.NewRequest("GET", "/motorcycles", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	// ถ้ามีสิทธิ์จริงควรได้ 200 OK
	assert.Equal(t, http.StatusOK, w.Code)
}

// TestMenuService_HasAccess ทดสอบ service layer
func TestMenuService_HasAccess(t *testing.T) {
	// ต้องเชื่อมต่อกับ database ของทดสอบ
	// หรือใช้ mock repository
	t.Skip("Skip: ต้องเตรียม test database หรือ mock repository")

	menuRepo := menurepo.NewMenuRepository()
	menuService := menuservice.NewMenuService(menuRepo)

	// ทดสอบการเช็คสิทธิ์
	hasAccess, err := menuService.HasAccess("test_user", "motorcycles", "view")
	assert.NoError(t, err)
	assert.False(t, hasAccess) // test_user ไม่มีสิทธิ์

	// ทดสอบ action ที่ไม่ถูกต้อง
	_, err = menuService.HasAccess("test_user", "motorcycles", "invalid_action")
	assert.Error(t, err)
	assert.Equal(t, menuservice.ErrInvalidPermissionAction, err)
}

// TestPermissionActions ทดสอบว่า action ทั้งหมดทำงานถูกต้อง
func TestPermissionActions(t *testing.T) {
	validActions := []string{"view", "create", "update", "delete", "export", "print", "approve"}

	for _, action := range validActions {
		t.Run("Action_"+action, func(t *testing.T) {
			gin.SetMode(gin.TestMode)
			router := gin.New()

			// Mock user ไม่มีสิทธิ์
			router.Use(func(c *gin.Context) {
				c.Set("AccUser", "no_permission_user")
				c.Next()
			})

			router.GET("/test", middleware.RequirePermission("motorcycles", action), func(c *gin.Context) {
				c.JSON(http.StatusOK, gin.H{"message": "success"})
			})

			req, _ := http.NewRequest("GET", "/test", nil)
			w := httptest.NewRecorder()
			router.ServeHTTP(w, req)

			// ทุก action ควรได้ 403 เพราะ user ไม่มีสิทธิ์
			assert.Equal(t, http.StatusForbidden, w.Code)
		})
	}
}
