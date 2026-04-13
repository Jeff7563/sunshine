# Sunshine Backend - Docker Compose Deployment

## 🚀 Overview

Backend API พร้อม **Prometheus + Grafana monitoring stack** ใน Docker Compose

**Architecture:**
- ✅ **Backend API** (Go + Gin) - REST API with JWT authentication
- ✅ **PostgreSQL** - Main database
- ✅ **Prometheus** - Metrics collection & alerting
- ✅ **Grafana** - Pre-configured dashboard
- ✅ **pgAdmin** - Database management
- ✅ (Optional) MySQL + phpMyAdmin

## 📋 Prerequisites

- Docker Desktop installed and running
- Docker Compose v2
- 4GB+ RAM available

## 🚀 Quick Start

### Windows
```powershell
.\deploy-docker.ps1
```

### Linux/Mac
```bash
chmod +x deploy-docker.sh
./deploy-docker.sh
```

## 📦 Manual Deployment

### 1. Start All Services
```bash
docker compose up -d --build
```

### 2. Check Status
```bash
docker compose ps
```

### 3. View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f prometheus
docker compose logs -f grafana
```

## 🌐 Access Services

| Service | URL | Credentials |
|---------|-----|-------------|
| **Backend API** | http://localhost:3000 | - |
| **Prometheus** | http://localhost:9090 | - |
| **Grafana** | http://localhost:3001 | admin / admin123 |
| **pgAdmin** | http://localhost:8081 | sun@sun.com / sun |
| **PostgreSQL** | localhost:5432 | sun / sun |
| **phpMyAdmin** (optional) | http://localhost:8080 | sun / sun |
| **MySQL** (optional) | localhost:3306 | sun / sun |

## 📊 Monitoring

### Grafana Dashboard

1. เปิด http://localhost:3001
2. Login: `admin` / `admin123`
3. Dashboard จะถูก import อัตโนมัติ: **Sunshine Backend Monitoring**

**Dashboard Features:**
- Request Rate (req/s)
- Response Time (p95, p99)
- Error Rate %
- Memory & CPU Usage
- Database Connections
- Active Backend Instances

### Prometheus

เปิด http://localhost:9090 เพื่อ:
- Query metrics โดยตรง
- ดู alert rules
- ตรวจสอบ targets

**Example Queries:**
```promql
# Request rate
rate(http_requests_total{job="sunshine-backend"}[5m])

# Error rate
sum(rate(http_requests_total{status=~"5.."}[5m])) 
/ 
sum(rate(http_requests_total[5m]))

# P95 response time
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))

# Database connections
database_connections{state="in_use"}
```

## 🔧 Configuration

### Environment Variables

แก้ไขใน `docker-compose.yml` หรือสร้าง `.env` file:

```env
# Backend
DATABASE_URL=postgres://sun:sun@postgres:5432/sunshine
JWT_SECRET=your-secret-key-min-32-characters-long!!
PORT=3000

# Grafana
GF_SECURITY_ADMIN_PASSWORD=admin123

# PostgreSQL
POSTGRES_PASSWORD=sun
```

### Custom Prometheus Config

แก้ไข `docker/prometheus/prometheus.yml`:
```yaml
scrape_configs:
  - job_name: 'sunshine-backend'
    scrape_interval: 10s
    static_configs:
      - targets: ['backend:3000']
```

### Alert Rules

แก้ไข `docker/prometheus/alerts.yml` เพื่อปรับ alert conditions

## 🧪 Testing

### Health Check
```powershell
# PowerShell
Invoke-WebRequest http://localhost:3000/health

# Bash
curl http://localhost:3000/health
```

### Metrics Endpoint
```bash
curl http://localhost:3000/metrics
```

### API Endpoints
```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test123"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test123"}'
```

## 📋 Docker Commands

### Container Management
```bash
# Start services
docker compose up -d

# Stop services
docker compose down

# Restart specific service
docker compose restart backend

# Rebuild and restart
docker compose up -d --build backend

# Remove all (including volumes)
docker compose down -v
```

### Logs & Debugging
```bash
# View all logs
docker compose logs -f

# View specific service logs
docker compose logs -f backend
docker compose logs -f prometheus

# Last 100 lines
docker compose logs --tail=100 backend

# Shell into container
docker compose exec backend sh
docker compose exec postgres psql -U sun -d sunshine
```

### Resource Monitoring
```bash
# Container stats
docker stats

# Service status
docker compose ps

# Disk usage
docker system df
```

## 🔄 Scale Backend

```bash
# Scale to 3 instances
docker compose up -d --scale backend=3

# Note: ต้องแก้ ports mapping ใน docker-compose.yml
# หรือใช้ reverse proxy (nginx/traefik)
```

## 🛠️ Troubleshooting

### Backend ไม่สามารถเชื่อมต่อ Database
```bash
# ตรวจสอบ PostgreSQL
docker compose logs postgres

# เข้า shell test connection
docker compose exec backend sh
nc -zv postgres 5432
```

### Prometheus ไม่เห็น Backend metrics
```bash
# ตรวจสอบ Prometheus targets
# เปิด http://localhost:9090/targets

# ควรเห็น sunshine-backend เป็น UP
```

### Grafana ไม่แสดง dashboard
```bash
# ตรวจสอบ provisioning
docker compose exec grafana ls -la /etc/grafana/provisioning/dashboards/

# Restart Grafana
docker compose restart grafana
```

### Port conflicts
```bash
# หา process ที่ใช้ port 3000
# Windows
netstat -ano | findstr :3000

# Linux/Mac
lsof -i :3000
```

## 📁 Project Structure

```
sunshine/
├── docker-compose.yml              # Main compose file
├── deploy-docker.ps1              # Windows deployment
├── deploy-docker.sh               # Linux/Mac deployment
├── docker/
│   ├── prometheus/
│   │   ├── prometheus.yml        # Prometheus config
│   │   └── alerts.yml            # Alert rules
│   └── grafana/
│       └── provisioning/
│           ├── datasources/      # Prometheus datasource
│           └── dashboards/       # Pre-built dashboards
└── backend/
    ├── Dockerfile
    ├── main.go
    └── ...
```

## 🔐 Security Notes

**สำหรับ Production:**
1. เปลี่ยน passwords ทั้งหมด
2. ใช้ secrets management (Docker secrets, Vault)
3. เปิด HTTPS
4. จำกัด network exposure
5. ตั้งค่า authentication ใน Prometheus/Grafana
6. Enable TLS ใน PostgreSQL
7. ใช้ reverse proxy (nginx, traefik)

## 📚 Additional Resources

- [Backend API Documentation](backend/README.md)
- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/)
- [Docker Compose](https://docs.docker.com/compose/)
