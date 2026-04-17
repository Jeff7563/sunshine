package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

// Config เก็บค่าคอนฟิกต่างๆ ของแอปพลิเคชัน
type Config struct {
	DatabaseURL        string // URL สำหรับเชื่อมต่อฐานข้อมูลหลัก
	AccountDatabaseURL string // URL สำหรับเชื่อมต่อฐานข้อมูล account/auth
	JWTSecret          string // Secret key สำหรับเซ็น JWT token
	Port               string // Port ที่ server จะรัน
}

// Load โหลดค่าคอนฟิกจากไฟล์ .env และตัวแปร environment
func Load() *Config {
	// พยายามโหลดไฟล์ .env (ถ้าไม่มีก็ใช้ค่า default)
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found")
	}

	return &Config{
		DatabaseURL:        getEnv("DATABASE_URL", defaultDatabaseURL()),
		AccountDatabaseURL: getEnv("ACCOUNT_DATABASE_URL", defaultAccountDatabaseURL()),
		JWTSecret:          getEnv("JWT_SECRET", "your-secret-key-min-32-characters-long!!"),
		Port:               getEnv("PORT", "3000"),
	}
}

func defaultDatabaseURL() string {
	if isRunningInDocker() {
		return "postgres://sun:sun@sunshine-postgres:5432/sunshine?sslmode=disable"
	}

	return "postgres://sun:sun@localhost:5432/sunshine?sslmode=disable"
}

func defaultAccountDatabaseURL() string {
	if isRunningInDocker() {
		return "sun:sun@tcp(sunshine-mysql:3306)/intranet"
	}

	return ""
}

func isRunningInDocker() bool {
	if _, err := os.Stat("/.dockerenv"); err == nil {
		return true
	}

	return false
}

// getEnv ดึงค่าจาก environment variable หรือใช้ค่า default ถ้าไม่มี
func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
