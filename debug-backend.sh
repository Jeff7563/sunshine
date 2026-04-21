#!/bin/bash
# =====================================================
# Backend Debug Script
# ใช้สำหรับ debug ปัญหา Backend container
# =====================================================

echo "========================================="
echo "🔍 Backend Container Debugging"
echo "========================================="

echo ""
echo "📦 1. ตรวจสอบสถานะ containers ทั้งหมด"
echo "========================================="
docker ps -a | grep sunshine

echo ""
echo "🔍 2. ตรวจสอบ Backend container status"
echo "========================================="
docker inspect -f '{{.State.Status}}' sunshine-backend
docker inspect -f '{{.State.Running}}' sunshine-backend
docker inspect -f '{{.State.ExitCode}}' sunshine-backend

echo ""
echo "🌐 3. ตรวจสอบ network connectivity"
echo "========================================="
docker network inspect sunshine | grep -A 10 sunshine-backend || echo "❌ Backend not in sunshine network"

echo ""
echo "🔧 4. ตรวจสอบ environment variables"
echo "========================================="
docker exec sunshine-backend printenv | grep -E 'DATABASE_URL|REDIS_URL|PORT|JWT_SECRET' | sed 's/:.*@/:****@/g' | sed 's/JWT_SECRET=.*/JWT_SECRET=****/g'

echo ""
echo "📋 5. ตรวจสอบ Backend logs"
echo "========================================="
docker logs sunshine-backend 2>&1

echo ""
echo "🔌 6. ทดสอบการเชื่อมต่อจาก Backend ไปยัง services อื่น"
echo "========================================="
echo "Testing PostgreSQL..."
docker exec sunshine-backend ping -c 2 sunshine-postgres 2>&1 || echo "❌ Cannot reach PostgreSQL"

echo "Testing MySQL..."
docker exec sunshine-backend ping -c 2 sunshine-mysql 2>&1 || echo "❌ Cannot reach MySQL"

echo "Testing Redis..."
docker exec sunshine-backend ping -c 2 sunshine-redis 2>&1 || echo "❌ Cannot reach Redis"

echo ""
echo "🏥 7. ทดสอบ health endpoint"
echo "========================================="
curl -v http://localhost:3008/health 2>&1

echo ""
echo "========================================="
echo "✅ Debug complete"
echo "========================================="
