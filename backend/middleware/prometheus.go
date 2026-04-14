package middleware

import (
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
)

var (
	// ตัวนับจำนวนคำขอ HTTP
	httpRequestsTotal = promauto.NewCounterVec(
		prometheus.CounterOpts{
			Name: "http_requests_total",
			Help: "Total number of HTTP requests",
		},
		[]string{"method", "path", "status"},
	)

	// ฮิสโตแกรมเก็บระยะเวลาของคำขอ HTTP
	httpRequestDuration = promauto.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "http_request_duration_seconds",
			Help:    "HTTP request latency in seconds",
			Buckets: prometheus.DefBuckets,
		},
		[]string{"method", "path", "status"},
	)

	// เกจสำหรับจำนวนการเชื่อมต่อฐานข้อมูล
	databaseConnections = promauto.NewGaugeVec(
		prometheus.GaugeOpts{
			Name: "database_connections",
			Help: "Current number of database connections",
		},
		[]string{"state"},
	)

	// ตัวนับจำนวนข้อผิดพลาดของฐานข้อมูล
	databaseErrors = promauto.NewCounter(
		prometheus.CounterOpts{
			Name: "database_errors_total",
			Help: "Total number of database errors",
		},
	)

	// เกจสำหรับจำนวน session ที่กำลังใช้งาน
	activeSessions = promauto.NewGauge(
		prometheus.GaugeOpts{
			Name: "active_sessions_total",
			Help: "Current number of active user sessions",
		},
	)
)

// PrometheusMiddleware ใช้ติดตามค่าตัวชี้วัดของคำขอ HTTP
func PrometheusMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		path := c.FullPath()
		if path == "" {
			path = c.Request.URL.Path
		}

		// ประมวลผลคำขอ
		c.Next()

		// บันทึกค่าตัวชี้วัด
		duration := time.Since(start).Seconds()
		status := strconv.Itoa(c.Writer.Status())
		method := c.Request.Method

		httpRequestsTotal.WithLabelValues(method, path, status).Inc()
		httpRequestDuration.WithLabelValues(method, path, status).Observe(duration)
	}
}

// UpdateDatabaseMetrics อัปเดตค่าตัวชี้วัดการเชื่อมต่อฐานข้อมูล
func UpdateDatabaseMetrics(open, inUse, idle int) {
	databaseConnections.WithLabelValues("open").Set(float64(open))
	databaseConnections.WithLabelValues("in_use").Set(float64(inUse))
	databaseConnections.WithLabelValues("idle").Set(float64(idle))
}

// RecordDatabaseError เพิ่มตัวนับข้อผิดพลาดของฐานข้อมูล
func RecordDatabaseError() {
	databaseErrors.Inc()
}

// UpdateActiveSessions อัปเดตเกจของจำนวน session ที่กำลังใช้งาน
func UpdateActiveSessions(count int) {
	activeSessions.Set(float64(count))
}
