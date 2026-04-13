#!/bin/bash

# ========================================
# Sunshine Docker Compose Deployment Script
# ========================================

set -e

echo ""
echo "🚀 Starting Sunshine Docker Compose Deployment..."
echo "================================================"
echo ""

# Check if Docker is running
echo "🔍 Checking Docker status..."
if ! docker ps > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi
echo "✅ Docker is running"

# Check if docker-compose is available
echo "🔍 Checking Docker Compose..."
if ! docker compose version > /dev/null 2>&1; then
    echo "❌ Docker Compose not found. Please install Docker with Compose v2."
    exit 1
fi
echo "✅ Docker Compose is available"

echo ""
echo "🛑 Stopping existing containers..."
docker compose down

echo ""
echo "🏗️  Building and starting all services..."
echo "================================================"
docker compose up -d --build

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

echo ""
echo "📊 Checking service health..."
echo "================================================"

# Check services
services=(
    "sunshine-postgres:PostgreSQL:5432"
    "sunshine-backend:Backend API:3000"
    "sunshine-prometheus:Prometheus:9090"
    "sunshine-grafana:Grafana:3001"
)

for service in "${services[@]}"; do
    IFS=':' read -r container name port <<< "$service"
    if docker ps --filter "name=$container" --format "{{.Status}}" | grep -q "Up"; then
        echo "✅ $name - Running on port $port"
    else
        echo "❌ $name - Not running"
    fi
done

echo ""
echo "================================================"
echo "✅ Deployment completed!"
echo "================================================"
echo ""

echo "📌 Service URLs:"
echo "  🔧 Backend API:       http://localhost:3000"
echo "  📊 Prometheus:        http://localhost:9090"
echo "  📈 Grafana:           http://localhost:3001"
echo "  🗄️  PostgreSQL:        localhost:5432"
echo "  🐘 pgAdmin:           http://localhost:8081"
echo "  (Optional) MySQL:     localhost:3306"
echo "  (Optional) phpMyAdmin: http://localhost:8080"

echo ""
echo "🔐 Default Credentials:"
echo "  Grafana:    admin / admin123"
echo "  pgAdmin:    sun@sun.com / sun"
echo "  PostgreSQL: sun / sun"

echo ""
echo "🧪 Test Backend Health:"
echo "  curl http://localhost:3000/health"

echo ""
echo "📋 Useful Commands:"
echo "  View logs:     docker compose logs -f"
echo "  Stop all:      docker compose down"
echo "  Restart:       docker compose restart"
echo "  View status:   docker compose ps"
echo ""
