# ========================================
# Sunshine Docker Compose Deployment Script
# ========================================

Write-Host ""
Write-Host "🚀 Starting Sunshine Docker Compose Deployment..." -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
Write-Host "🔍 Checking Docker status..." -ForegroundColor Yellow
try {
    docker ps | Out-Null
    Write-Host "✅ Docker is running" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not running. Please start Docker Desktop first." -ForegroundColor Red
    exit 1
}

# Check if docker-compose is available
Write-Host "🔍 Checking Docker Compose..." -ForegroundColor Yellow
try {
    docker compose version | Out-Null
    Write-Host "✅ Docker Compose is available" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker Compose not found. Please install Docker Desktop with Compose v2." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🛑 Stopping existing containers..." -ForegroundColor Yellow
docker compose down

Write-Host ""
Write-Host "🏗️  Building and starting all services..." -ForegroundColor Yellow
Write-Host "================================================" -ForegroundColor Yellow
docker compose up -d --build

Write-Host ""
Write-Host "⏳ Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "📊 Checking service health..." -ForegroundColor Yellow
Write-Host "================================================" -ForegroundColor Yellow

# Check services
$services = @(
    @{Name="PostgreSQL"; Container="sunshine-postgres"; Port=5432},
    @{Name="Backend API"; Container="sunshine-backend"; Port=3000},
    @{Name="Prometheus"; Container="sunshine-prometheus"; Port=9090},
    @{Name="Grafana"; Container="sunshine-grafana"; Port=3001}
)

foreach ($service in $services) {
    $status = docker ps --filter "name=$($service.Container)" --format "{{.Status}}"
    if ($status) {
        Write-Host "✅ $($service.Name) - Running on port $($service.Port)" -ForegroundColor Green
    } else {
        Write-Host "❌ $($service.Name) - Not running" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "✅ Deployment completed!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""

Write-Host "📌 Service URLs:" -ForegroundColor Cyan
Write-Host "  🔧 Backend API:       http://localhost:3000" -ForegroundColor White
Write-Host "  📊 Prometheus:        http://localhost:9090" -ForegroundColor White
Write-Host "  📈 Grafana:           http://localhost:3001" -ForegroundColor White
Write-Host "  🗄️  PostgreSQL:        localhost:5432" -ForegroundColor White
Write-Host "  🐘 pgAdmin:           http://localhost:8081" -ForegroundColor White
Write-Host "  (Optional) MySQL:     localhost:3306" -ForegroundColor Gray
Write-Host "  (Optional) phpMyAdmin: http://localhost:8080" -ForegroundColor Gray

Write-Host ""
Write-Host "🔐 Default Credentials:" -ForegroundColor Yellow
Write-Host "  Grafana:    admin / admin123" -ForegroundColor White
Write-Host "  pgAdmin:    sun@sun.com / sun" -ForegroundColor White
Write-Host "  PostgreSQL: sun / sun" -ForegroundColor White

Write-Host ""
Write-Host "🧪 Test Backend Health:" -ForegroundColor Magenta
Write-Host "  curl http://localhost:3000/health" -ForegroundColor White

Write-Host ""
Write-Host "📋 Useful Commands:" -ForegroundColor Cyan
Write-Host "  View logs:     docker compose logs -f" -ForegroundColor White
Write-Host "  Stop all:      docker compose down" -ForegroundColor White
Write-Host "  Restart:       docker compose restart" -ForegroundColor White
Write-Host "  View status:   docker compose ps" -ForegroundColor White

Write-Host ""
Write-Host "✨ Opening Grafana dashboard..." -ForegroundColor Green
Start-Sleep -Seconds 2
Start-Process "http://localhost:3001"
