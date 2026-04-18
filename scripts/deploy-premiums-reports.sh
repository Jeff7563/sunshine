#!/usr/bin/env bash
set -euo pipefail

# Deploy backend/frontend containers and verify premiums reports endpoint.
# Run this script on the target server where Docker is available.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DOCKER_DIR="$ROOT_DIR/docker"

if ! command -v docker >/dev/null 2>&1; then
  echo "[ERROR] docker command not found"
  exit 1
fi

if docker compose version >/dev/null 2>&1; then
  COMPOSE=(docker compose)
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE=(docker-compose)
else
  echo "[ERROR] docker compose is not available"
  exit 1
fi

echo "[STEP] Build backend image"
docker build --pull -f "$ROOT_DIR/backend/Dockerfile" -t sunshine-backend:latest "$ROOT_DIR/backend"

echo "[STEP] Build frontend image"
docker build --pull -f "$ROOT_DIR/frontend/Dockerfile" -t sunshine-frontend:latest "$ROOT_DIR/frontend"

echo "[STEP] Ensure network exists"
docker network create sunshine >/dev/null 2>&1 || true

echo "[STEP] Restart backend + frontend"
cd "$DOCKER_DIR"
"${COMPOSE[@]}" -f docker-compose.backend.yml up -d --force-recreate backend
"${COMPOSE[@]}" -f docker-compose.frontend.yml up -d --force-recreate frontend

echo "[STEP] Wait for backend health"
for i in $(seq 1 30); do
  if curl -sf "http://localhost:3008/health" >/dev/null; then
    echo "[OK] backend health is up"
    break
  fi

  if [ "$i" -eq 30 ]; then
    echo "[ERROR] backend health check failed after 30 attempts"
    docker logs sunshine-backend --tail 80 || true
    exit 1
  fi

  sleep 2
done

echo "[STEP] Verify reports endpoint"
REPORT_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3008/premiums/reports/overview" || true)
if [ "$REPORT_STATUS" = "200" ] || [ "$REPORT_STATUS" = "401" ]; then
  echo "[OK] /premiums/reports/overview status=$REPORT_STATUS"
else
  echo "[ERROR] /premiums/reports/overview unexpected status=$REPORT_STATUS"
  docker logs sunshine-backend --tail 120 || true
  exit 1
fi

echo "[STEP] Show running containers"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | grep -E "sunshine-backend|sunshine-frontend" || true

echo "[DONE] Deployment and verification completed"
