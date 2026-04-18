param(
  [string]$TargetUrl = "http://10.10.10.68:3008"
)

$ErrorActionPreference = "Stop"

Write-Host "[STEP] Check /health"
$healthStatus = curl.exe -s -o NUL -w "%{http_code}" "$TargetUrl/health"
Write-Host "health_status=$healthStatus"

Write-Host "[STEP] Check /auth/login with empty body"
$authStatus = curl.exe -s -o NUL -w "%{http_code}" -X POST -H "Content-Type: application/json" -d "{}" "$TargetUrl/auth/login"
Write-Host "auth_login_status=$authStatus"

Write-Host "[STEP] Check /premiums/reports/overview"
$reportStatus = curl.exe -s -o NUL -w "%{http_code}" "$TargetUrl/premiums/reports/overview"
Write-Host "premium_reports_status=$reportStatus"

if ($reportStatus -eq "200" -or $reportStatus -eq "401") {
  Write-Host "[OK] reports endpoint is available"
} else {
  Write-Host "[WARN] reports endpoint is not available yet"
}
