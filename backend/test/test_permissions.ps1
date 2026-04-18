# =====================================================
# API Permission Test Script (PowerShell)
# ทดสอบว่าทุก endpoint มีการเช็คสิทธิ์ครบถ้วน
# =====================================================

# ตั้งค่า
$BaseUrl = "http://10.10.11.187:3008"
$Token = ""  # ใส่ token ที่นี่หรือจะ login อัตโนมัติ

# ถ้าไม่มี token ให้ login ก่อน
if ([string]::IsNullOrEmpty($Token)) {
    # ใช้ credentials เริ่มต้น
    $DefaultUsername = "67165"
    $DefaultPassword = "19061"
    
    Write-Host "ใช้ username: $DefaultUsername (Enter เพื่อใช้ค่าเริ่มต้น หรือพิมพ์ username ใหม่): " -ForegroundColor Yellow -NoNewline
    $InputUsername = Read-Host
    $Username = if ([string]::IsNullOrEmpty($InputUsername)) { $DefaultUsername } else { $InputUsername }
    
    Write-Host "กรุณาใส่ password (Enter เพื่อใช้ค่าเริ่มต้น): " -ForegroundColor Yellow -NoNewline
    $Password = Read-Host -AsSecureString
    $PasswordText = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($Password))
    if ([string]::IsNullOrEmpty($PasswordText)) {
        $PasswordText = $DefaultPassword
    }
    
    Write-Host "`nกำลัง login..." -ForegroundColor Yellow
    
    $LoginBody = @{
        username = $Username
        password = $PasswordText
    } | ConvertTo-Json
    
    try {
        $LoginResponse = Invoke-RestMethod -Uri "$BaseUrl/auth/login" -Method Post -Body $LoginBody -ContentType "application/json"
        $Token = $LoginResponse.access_token
        Write-Host "✅ Login สำเร็จ`n" -ForegroundColor Green
    } catch {
        Write-Host "❌ Login ล้มเหลว: $_" -ForegroundColor Red
        exit 1
    }
}

# ฟังก์ชันทดสอบ
function Test-Endpoint {
    param(
        [string]$Method,
        [string]$Endpoint,
        [string]$Permission,
        [string]$Data = $null
    )
    
    Write-Host "Testing: " -NoNewline -ForegroundColor Yellow
    Write-Host "$Method $Endpoint " -NoNewline
    Write-Host "(requires: $Permission)" -ForegroundColor Cyan
    
    $Headers = @{
        "Authorization" = "Bearer $Token"
    }
    
    try {
        if ([string]::IsNullOrEmpty($Data)) {
            $Response = Invoke-WebRequest -Uri "$BaseUrl$Endpoint" -Method $Method -Headers $Headers -ErrorAction Stop
        } else {
            $Response = Invoke-WebRequest -Uri "$BaseUrl$Endpoint" -Method $Method -Headers $Headers -Body $Data -ContentType "application/json" -ErrorAction Stop
        }
        
        $StatusCode = $Response.StatusCode
        if ($StatusCode -eq 200 -or $StatusCode -eq 201) {
            Write-Host "✅ $StatusCode - มีสิทธิ์" -ForegroundColor Green
        } else {
            Write-Host "⚠️  $StatusCode" -ForegroundColor Yellow
        }
    } catch {
        $StatusCode = $_.Exception.Response.StatusCode.value__
        if ($StatusCode -eq 403) {
            Write-Host "❌ 403 - ไม่มีสิทธิ์ $Permission" -ForegroundColor Red
        } elseif ($StatusCode -eq 401) {
            Write-Host "❌ 401 - Token ไม่ถูกต้อง" -ForegroundColor Red
        } else {
            Write-Host "⚠️  $StatusCode - $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }
    Write-Host ""
}

Write-Host "`n=================================================" -ForegroundColor Green
Write-Host "   API Permission Test" -ForegroundColor Green
Write-Host "=================================================`n" -ForegroundColor Green

# ทดสอบ Motorcycles
Write-Host "=== Motorcycles ===" -ForegroundColor Yellow
Test-Endpoint -Method "GET" -Endpoint "/motorcycles" -Permission "view"
Test-Endpoint -Method "GET" -Endpoint "/motorcycles/brands" -Permission "view"
Test-Endpoint -Method "POST" -Endpoint "/motorcycles/brands" -Permission "create" -Data '{"name":"Test Brand"}'
Test-Endpoint -Method "PUT" -Endpoint "/motorcycles/brands/1" -Permission "update" -Data '{"name":"Updated Brand"}'
Test-Endpoint -Method "DELETE" -Endpoint "/motorcycles/brands/999" -Permission "delete"

# ทดสอบ Stock
Write-Host "=== Stock ===" -ForegroundColor Yellow
Test-Endpoint -Method "GET" -Endpoint "/stock/branches" -Permission "view"
Test-Endpoint -Method "POST" -Endpoint "/stock/branches" -Permission "create" -Data '{"name":"Test Branch"}'
Test-Endpoint -Method "PUT" -Endpoint "/stock/branches/1" -Permission "update" -Data '{"name":"Updated Branch"}'
Test-Endpoint -Method "DELETE" -Endpoint "/stock/branches/999" -Permission "delete"

# ทดสอบ Products
Write-Host "=== Products ===" -ForegroundColor Yellow
Test-Endpoint -Method "GET" -Endpoint "/products/types" -Permission "view"
Test-Endpoint -Method "POST" -Endpoint "/products/types" -Permission "create" -Data '{"name":"Test Type"}'
Test-Endpoint -Method "PUT" -Endpoint "/products/types/1" -Permission "update" -Data '{"name":"Updated Type"}'
Test-Endpoint -Method "DELETE" -Endpoint "/products/types/999" -Permission "delete"

# ทดสอบ Sales
Write-Host "=== Sales ===" -ForegroundColor Yellow
Test-Endpoint -Method "GET" -Endpoint "/sales" -Permission "view"
Test-Endpoint -Method "POST" -Endpoint "/sales" -Permission "create" -Data '{"total":1000}'
Test-Endpoint -Method "PUT" -Endpoint "/sales/1" -Permission "update" -Data '{"total":2000}'
Test-Endpoint -Method "DELETE" -Endpoint "/sales/999" -Permission "delete"

# ทดสอบ Premiums
Write-Host "=== Premiums ===" -ForegroundColor Yellow
Test-Endpoint -Method "GET" -Endpoint "/premiums" -Permission "view"
Test-Endpoint -Method "GET" -Endpoint "/premiums/reports/overview" -Permission "view"
Test-Endpoint -Method "POST" -Endpoint "/premiums" -Permission "create" -Data '{"amount":5000}'
Test-Endpoint -Method "PUT" -Endpoint "/premiums/1" -Permission "update" -Data '{"amount":6000}'
Test-Endpoint -Method "DELETE" -Endpoint "/premiums/999" -Permission "delete"

# ทดสอบ Accounts
Write-Host "=== Accounts ===" -ForegroundColor Yellow
Test-Endpoint -Method "GET" -Endpoint "/accounts" -Permission "view"
Test-Endpoint -Method "GET" -Endpoint "/accounts/1" -Permission "view"
Test-Endpoint -Method "PUT" -Endpoint "/accounts/1/profile" -Permission "update" -Data '{"name":"Updated Name"}'

Write-Host "`n=================================================" -ForegroundColor Green
Write-Host "   Test Complete" -ForegroundColor Green
Write-Host "=================================================`n" -ForegroundColor Green
