#!/usr/bin/env bash
set -euo pipefail

TARGET_URL="${1:-http://10.10.10.68:3008}"

echo "[STEP] Check /health"
HEALTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$TARGET_URL/health" || true)
echo "health_status=$HEALTH_STATUS"

echo "[STEP] Check /auth/login with empty body"
AUTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Content-Type: application/json" -d "{}" "$TARGET_URL/auth/login" || true)
echo "auth_login_status=$AUTH_STATUS"

echo "[STEP] Check /premiums/reports/overview"
REPORT_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$TARGET_URL/premiums/reports/overview" || true)
echo "premium_reports_status=$REPORT_STATUS"

if [ "$REPORT_STATUS" = "200" ] || [ "$REPORT_STATUS" = "401" ]; then
  echo "[OK] reports endpoint is available"
else
  echo "[WARN] reports endpoint is not available yet"
fi
