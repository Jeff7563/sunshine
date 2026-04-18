#!/bin/bash

# =====================================================
# API Permission Test Script
# ทดสอบว่าทุก endpoint มีการเช็คสิทธิ์ครบถ้วน
# =====================================================

# สี
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ตั้งค่า
BASE_URL="http://10.10.11.187:3008"
TOKEN=""  # ใส่ token ที่นี่

# ถ้าไม่มี token ให้ login ก่อน
if [ -z "$TOKEN" ]; then
    # ใช้ credentials เริ่มต้น หรือให้ผู้ใช้ใส่เอง
    USERNAME="67165"
    PASSWORD="19061"
    
    echo -e "${YELLOW}ใช้ username: $USERNAME (Enter เพื่อใช้ค่าเริ่มต้น หรือพิมพ์ username ใหม่):${NC}"
    read INPUT_USERNAME
    if [ ! -z "$INPUT_USERNAME" ]; then
        USERNAME=$INPUT_USERNAME
    fi
    
    echo -e "${YELLOW}กรุณาใส่ password:${NC}"
    read -s INPUT_PASSWORD
    if [ ! -z "$INPUT_PASSWORD" ]; then
        PASSWORD=$INPUT_PASSWORD
    fi
    
    echo -e "\n${YELLOW}กำลัง login...${NC}"
    LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
        -H "Content-Type: application/json" \
        -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")
    
    TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
    
    if [ -z "$TOKEN" ]; then
        echo -e "${RED}❌ Login ล้มเหลว${NC}"
        echo $LOGIN_RESPONSE
        exit 1
    fi
    
    echo -e "${GREEN}✅ Login สำเร็จ${NC}\n"
fi

# ฟังก์ชันทดสอบ
test_endpoint() {
    local METHOD=$1
    local ENDPOINT=$2
    local PERMISSION=$3
    local DATA=$4
    
    echo -e "${YELLOW}Testing:${NC} $METHOD $ENDPOINT (requires: $PERMISSION)"
    
    if [ -z "$DATA" ]; then
        RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" -X $METHOD \
            -H "Authorization: Bearer $TOKEN" \
            "$BASE_URL$ENDPOINT")
    else
        RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" -X $METHOD \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            -d "$DATA" \
            "$BASE_URL$ENDPOINT")
    fi
    
    HTTP_CODE=$(echo "$RESPONSE" | grep "HTTP_CODE:" | cut -d: -f2)
    BODY=$(echo "$RESPONSE" | sed '/HTTP_CODE:/d')
    
    if [ "$HTTP_CODE" == "200" ] || [ "$HTTP_CODE" == "201" ]; then
        echo -e "${GREEN}✅ $HTTP_CODE - มีสิทธิ์${NC}"
    elif [ "$HTTP_CODE" == "403" ]; then
        echo -e "${RED}❌ 403 - ไม่มีสิทธิ์ $PERMISSION${NC}"
    elif [ "$HTTP_CODE" == "401" ]; then
        echo -e "${RED}❌ 401 - Token ไม่ถูกต้อง${NC}"
    else
        echo -e "${RED}⚠️  $HTTP_CODE - $BODY${NC}"
    fi
    echo ""
}

echo -e "${GREEN}=================================================${NC}"
echo -e "${GREEN}   API Permission Test${NC}"
echo -e "${GREEN}=================================================${NC}\n"

# ทดสอบ Motorcycles
echo -e "${YELLOW}=== Motorcycles ===${NC}"
test_endpoint "GET" "/motorcycles" "view"
test_endpoint "GET" "/motorcycles/brands" "view"
test_endpoint "POST" "/motorcycles/brands" "create" '{"name":"Test Brand"}'
test_endpoint "PUT" "/motorcycles/brands/1" "update" '{"name":"Updated Brand"}'
test_endpoint "DELETE" "/motorcycles/brands/999" "delete"

# ทดสอบ Stock
echo -e "${YELLOW}=== Stock ===${NC}"
test_endpoint "GET" "/stock/branches" "view"
test_endpoint "POST" "/stock/branches" "create" '{"name":"Test Branch"}'
test_endpoint "PUT" "/stock/branches/1" "update" '{"name":"Updated Branch"}'
test_endpoint "DELETE" "/stock/branches/999" "delete"

# ทดสอบ Products
echo -e "${YELLOW}=== Products ===${NC}"
test_endpoint "GET" "/products/types" "view"
test_endpoint "POST" "/products/types" "create" '{"name":"Test Type"}'
test_endpoint "PUT" "/products/types/1" "update" '{"name":"Updated Type"}'
test_endpoint "DELETE" "/products/types/999" "delete"

# ทดสอบ Sales
echo -e "${YELLOW}=== Sales ===${NC}"
test_endpoint "GET" "/sales" "view"
test_endpoint "POST" "/sales" "create" '{"total":1000}'
test_endpoint "PUT" "/sales/1" "update" '{"total":2000}'
test_endpoint "DELETE" "/sales/999" "delete"

# ทดสอบ Premiums
echo -e "${YELLOW}=== Premiums ===${NC}"
test_endpoint "GET" "/premiums" "view"
test_endpoint "GET" "/premiums/reports/overview" "view"
test_endpoint "POST" "/premiums" "create" '{"amount":5000}'
test_endpoint "PUT" "/premiums/1" "update" '{"amount":6000}'
test_endpoint "DELETE" "/premiums/999" "delete"

# ทดสอบ Accounts
echo -e "${YELLOW}=== Accounts ===${NC}"
test_endpoint "GET" "/accounts" "view"
test_endpoint "GET" "/accounts/1" "view"
test_endpoint "PUT" "/accounts/1/profile" "update" '{"name":"Updated Name"}'

echo -e "${GREEN}=================================================${NC}"
echo -e "${GREEN}   Test Complete${NC}"
echo -e "${GREEN}=================================================${NC}"
