package config

// setup.go sets up the configuration for the application by loading environment variables from a .env file or using defaults. It supports both local development and Docker environments, allowing for flexible configuration management. The Config struct holds all necessary configuration values for the application to run properly.
import (
	"log"
	"os"
	"path/filepath"

	"github.com/joho/godotenv"
)

// Config เก็บค่าคอนฟิกต่างๆ ของแอปพลิเคชัน
type Config struct {
	DatabaseURL        string // URL สำหรับเชื่อมต่อฐานข้อมูลหลัก
	AccountDatabaseURL string // URL สำหรับเชื่อมต่อฐานข้อมูล account/auth
	RedisURL           string // URL สำหรับเชื่อมต่อ Redis สำหรับ session/token state
	JWTSecret          string // Secret key สำหรับเซ็น JWT token
	Port               string // Port ที่ server จะรัน
}

// Load โหลดค่าคอนฟิกจากไฟล์ .env และตัวแปร environment
func Load() *Config {
	// พยายามโหลดไฟล์ .env จากตำแหน่งที่เป็นไปได้ทั้ง local และ container
	if !loadDotEnv() && !hasInjectedConfig() {
		log.Println("No .env file found in the runtime paths; falling back to injected environment variables or defaults")
	}

	return &Config{
		DatabaseURL:        getEnv("DATABASE_URL", defaultDatabaseURL()),
		AccountDatabaseURL: getEnv("ACCOUNT_DATABASE_URL", defaultAccountDatabaseURL()),
		RedisURL:           getEnv("REDIS_URL", defaultRedisURL()),
		JWTSecret:          getEnv("JWT_SECRET", "your-secret-key-min-32-characters-long!!"),
		Port:               getEnv("PORT", "3008"),
	}
}

func loadDotEnv() bool {
	paths := []string{".env", "/root/.env", "/app/.env"}

	if executablePath, err := os.Executable(); err == nil {
		paths = append(paths, filepath.Join(filepath.Dir(executablePath), ".env"))
	}

	for _, path := range paths {
		if err := godotenv.Load(path); err == nil {
			log.Printf("Loaded environment from %s", path)
			return true
		}
	}

	return false
}

func hasInjectedConfig() bool {
	return os.Getenv("DATABASE_URL") != "" || os.Getenv("ACCOUNT_DATABASE_URL") != "" || os.Getenv("REDIS_URL") != ""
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

func defaultRedisURL() string {
	if isRunningInDocker() {
		return "redis://:sunRedis2026!Secure@sunshine-redis:6379/0"
	}

	return "redis://localhost:6379/0"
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
