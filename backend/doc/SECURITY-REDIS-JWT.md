# Redis & JWT Authentication System

## Overview

ระบบ Authentication ของ Sunshine ใช้ **JWT (JSON Web Token)** ร่วมกับ **Redis** เพื่อจัดการ session และควบคุม token lifecycle

## Architecture

```text
┌──────────────┐
│    Client    │
└──────┬───────┘
       │ 1. Login (username/password)
       ↓
┌──────────────────────────────────────────────────────────┐
│                      Backend API                          │
│                                                           │
│  ┌─────────────────────────────────────────────────┐    │
│  │  Auth Handler                                    │    │
│  │  1. Validate credentials (MySQL)                │    │
│  │  2. Generate JWT token                          │    │
│  │  3. Store session in Redis                      │    │
│  └─────────────────────────────────────────────────┘    │
│                                                           │
└───────────────────┬───────────────────┬───────────────────┘
                    │                   │
                    ↓                   ↓
            ┌──────────────┐    ┌──────────────┐
            │    MySQL     │    │    Redis     │
            │   accounts   │    │   sessions   │
            └──────────────┘    └──────────────┘
```

---

## JWT Token Structure

### Token Claims

JWT token ประกอบด้วย claims ดังนี้:

```go
type Claims struct {
    UserID      int       `json:"user_id"`
    Username    string    `json:"username"`
    FirstName   string    `json:"first_name"`
    LastName    string    `json:"last_name"`
    Status      string    `json:"status"`
    Duty        string    `json:"duty"`
    Tel         string    `json:"tel"`
    Email       string    `json:"email"`
    GroupComID  int       `json:"group_com_id"`
    BranchID    int       `json:"branch_id"`
    PositionID  int       `json:"position_id"`
    DepID       int       `json:"dep_id"`
    Role        string    `json:"role"`
    IssuedAt    time.Time `json:"iat"`
    ExpiresAt   time.Time `json:"exp"`
    jwt.RegisteredClaims
}
```

### Token Generation

```go
func (s *JWTService) GenerateToken(userID int, username string, ...) (string, error) {
    now := time.Now()
    
    // ตั้ง expiry time
    var expiresAt time.Time
    if rememberMe {
        expiresAt = now.Add(30 * 24 * time.Hour)  // 30 days
    } else {
        expiresAt = now.Add(24 * time.Hour)       // 24 hours
    }
    
    // สร้าง claims
    claims := &Claims{
        UserID:    userID,
        Username:  username,
        // ... other fields
        IssuedAt:  now,
        ExpiresAt: expiresAt,
    }
    
    // สร้าง token
    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    tokenString, err := token.SignedString(s.secret)
    
    // เก็บใน Redis
    s.storeSession(tokenString, expiresAt)
    
    return tokenString, nil
}
```

---

## Redis Session Management

### Key Structure

Redis ใช้เก็บ 2 ประเภทข้อมูล:

#### 1. Active Sessions
```
Key:   jwt:session:{token}
Value: {username}
TTL:   expiry time ตาม token
```

#### 2. Revoked Tokens (Blacklist)
```
Key:   jwt:revoked:{token}
Value: 1
TTL:   expiry time ตาม token
```

### Store Session

```go
func (s *JWTService) storeSession(token string, expiresAt time.Time) error {
    ctx := context.Background()
    key := "jwt:session:" + token
    ttl := time.Until(expiresAt)
    
    // เก็บ username เป็น value
    return s.redis.Set(ctx, key, username, ttl).Err()
}
```

### Validate Token

```go
func (s *JWTService) ValidateToken(tokenString string) (*Claims, error) {
    // 1. ตรวจสอบว่า token ถูก revoke หรือไม่
    if s.isRevoked(tokenString) {
        return nil, errors.New("token has been revoked")
    }
    
    // 2. Parse และ verify token signature
    token, err := jwt.ParseWithClaims(tokenString, &Claims{}, func(token *jwt.Token) (interface{}, error) {
        return s.secret, nil
    })
    
    if err != nil || !token.Valid {
        return nil, errors.New("invalid token")
    }
    
    // 3. ตรวจสอบว่ามี session ใน Redis
    if !s.hasActiveSession(tokenString) {
        return nil, errors.New("session not found")
    }
    
    claims, ok := token.Claims.(*Claims)
    if !ok {
        return nil, errors.New("invalid claims")
    }
    
    return claims, nil
}
```

### Check Revoked

```go
func (s *JWTService) isRevoked(token string) bool {
    ctx := context.Background()
    key := "jwt:revoked:" + token
    
    val, err := s.redis.Get(ctx, key).Result()
    return err == nil && val == "1"
}
```

### Check Active Session

```go
func (s *JWTService) hasActiveSession(token string) bool {
    ctx := context.Background()
    key := "jwt:session:" + token
    
    _, err := s.redis.Get(ctx, key).Result()
    return err == nil
}
```

---

## Authentication Flow

### 1. Login Flow

```text
1. Client POST /auth/login
   {
     "AccUser": "67165",
     "AccPass": "19061",
     "rememberMe": false
   }

2. Backend validates credentials
   - Query MySQL account table
   - Check password hash

3. Backend generates JWT token
   - Create Claims with user info
   - Sign token with JWT_SECRET
   - Set expiry (24h or 30d)

4. Backend stores session in Redis
   SET jwt:session:{token} = {username}
   EXPIRE jwt:session:{token} = {ttl}

5. Backend returns token
   {
     "token": "eyJhbGciOiJIUzI1NiIs...",
     "account": { ... }
   }

6. Client stores token (localStorage/cookie)
```

### 2. Protected Request Flow

```text
1. Client sends request with token
   GET /motorcycles
   Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

2. AuthMiddleware validates token
   a. Check if revoked in Redis
      GET jwt:revoked:{token}
      → If exists → 401 Unauthorized
   
   b. Verify token signature
      jwt.Parse(token, secret)
      → If invalid → 401 Unauthorized
   
   c. Check active session in Redis
      GET jwt:session:{token}
      → If not exists → 401 Unauthorized
   
   d. Extract claims
      user_id, username, role, etc.

3. Set user info in context
   c.Set("user_id", claims.UserID)
   c.Set("username", claims.Username)
   c.Set("AccUser", claims.Username)

4. PermissionMiddleware checks access
   - Query mn_user_menus table
   - Check if user has permission for this menu+action

5. Handler processes request
   - Access user info from context
   - Execute business logic
   - Return response
```

### 3. Refresh Token Flow

```text
1. Client POST /auth/refresh
   Authorization: Bearer {old_token}

2. Backend validates old token
   - Check if revoked
   - Check if expired
   - Verify signature

3. Backend generates new token
   - Same claims, new expiry
   - New signature

4. Backend updates Redis
   a. Delete old session
      DEL jwt:session:{old_token}
   
   b. Store new session
      SET jwt:session:{new_token} = {username}

5. Backend returns new token
   {
     "token": "eyJhbGciOiJIUzI1NiIs...",
     "account": { ... }
   }
```

### 4. Logout Flow

```text
1. Client POST /auth/logout
   Authorization: Bearer {token}

2. Backend revokes token
   a. Add to blacklist
      SET jwt:revoked:{token} = 1
      EXPIRE jwt:revoked:{token} = {remaining_ttl}
   
   b. Delete session
      DEL jwt:session:{token}

3. Backend returns success
   {
     "message": "logged out"
   }

4. Client removes token (localStorage/cookie)
```

---

## Token Lifecycle

### State Diagram

```text
                    ┌──────────┐
                    │  Login   │
                    └────┬─────┘
                         │ Generate token
                         ↓
    ┌────────────────────────────────────────┐
    │                                        │
    │   ACTIVE (stored in Redis)             │
    │   jwt:session:{token} exists           │
    │                                        │
    └────┬──────────────┬─────────────┬──────┘
         │              │             │
         │ Refresh      │ Logout      │ TTL Expires
         │              │             │
         ↓              ↓             ↓
    ┌─────────┐   ┌──────────┐  ┌──────────┐
    │  ACTIVE │   │ REVOKED  │  │ EXPIRED  │
    │(new tok)│   │(blacklist│  │(auto del)│
    └─────────┘   └──────────┘  └──────────┘
                       ↓              ↓
                       └──────┬───────┘
                              │ TTL Expires
                              ↓
                        ┌──────────┐
                        │ DELETED  │
                        │from Redis│
                        └──────────┘
```

### Token States

1. **ACTIVE**: Token valid, session exists in Redis
2. **REVOKED**: Token in blacklist (logout)
3. **EXPIRED**: Token TTL expired, auto-deleted from Redis
4. **INVALID**: Token signature invalid, parse error

---

## Redis Keys Explained

### Session Key Pattern

```
jwt:session:{full_token_string}
```

**Example:**
```
jwt:session:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Value:** Username (string)
```
"67165"
```

**TTL:** Same as token expiry
```
24 hours (default)
30 days (remember me)
```

### Revoked Key Pattern

```
jwt:revoked:{full_token_string}
```

**Example:**
```
jwt:revoked:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Value:** Flag (string)
```
"1"
```

**TTL:** Remaining time until original token expiry

---

## Security Considerations

### 1. Token Secret

```env
JWT_SECRET=your-secret-key-minimum-32-characters-long!!
```

- ต้องมีความยาวอย่างน้อย 32 characters
- ใช้ random string ที่ปลอดภัย
- ห้ามเผยแพร่ใน git repository
- เปลี่ยนใน production environment

### 2. Token Expiry

**Default (no remember me):**
- 24 hours

**Remember Me:**
- 30 days

**Trade-offs:**
- Short expiry = more secure, worse UX
- Long expiry = better UX, less secure

### 3. Token Revocation

**Why Redis?**
- Fast lookup (in-memory)
- Automatic TTL expiration
- No manual cleanup needed

**Alternative (without Redis):**
- Token revocation ทำไม่ได้ (stateless JWT)
- ต้องรอ token expire เอง
- ความเสี่ยงสูงขึ้นเมื่อ logout แล้ว token ยังใช้ได้

### 4. Session Supersession

**ปัญหา:** User login จากหลาย device พร้อมกัน

**Current Behavior:**
- Login ใหม่ไม่ revoke session เก่า
- ทุก session ใช้งานได้พร้อมกัน

**Alternative:** Single Session per User
```go
func (s *JWTService) GenerateToken(...) (string, error) {
    // Revoke all existing sessions for this user
    s.revokeUserSessions(username)
    
    // Generate new token
    // ...
}
```

### 5. Token Theft Protection

**Recommendations:**
- ใช้ HTTPS เท่านั้น
- Set HTTP-only cookies (ป้องกัน XSS)
- Set Secure flag on cookies
- Implement rate limiting
- Monitor suspicious activity

---

## Redis Connection

### Configuration

```go
// database/redis.go
func ConnectRedis() (*redis.Client, error) {
    opt, err := redis.ParseURL(os.Getenv("REDIS_URL"))
    if err != nil {
        return nil, err
    }
    
    client := redis.NewClient(opt)
    
    // Test connection
    ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
    defer cancel()
    
    if err := client.Ping(ctx).Err(); err != nil {
        return nil, err
    }
    
    return client, nil
}
```

### Environment Variable

```env
REDIS_URL=redis://localhost:6379/0
```

**Format:**
```
redis://[username:password@]host:port/database
```

**Docker:**
```env
REDIS_URL=redis://sunshine-redis:6379/0
```

---

## Performance Considerations

### 1. Redis Memory Usage

**Estimation:**
- Token size: ~500 bytes
- 10,000 active sessions: ~5 MB
- 100,000 active sessions: ~50 MB

**Conclusion:** Memory usage minimal, not a concern

### 2. Redis Latency

**Typical operations:**
- GET: < 1ms
- SET: < 1ms
- DEL: < 1ms

**Impact on request:** Negligible (< 5ms total)

### 3. Token Validation Cost

**Per request:**
1. Redis GET (check revoked): ~1ms
2. JWT parse & verify: ~0.5ms
3. Redis GET (check session): ~1ms

**Total:** ~2.5ms per request

---

## Monitoring & Debugging

### Check Active Sessions

```bash
# Redis CLI
redis-cli

# List all session keys
KEYS jwt:session:*

# Count active sessions
EVAL "return #redis.call('keys', 'jwt:session:*')" 0

# Get session info
GET jwt:session:eyJhbGciOiJIUzI1NiIs...

# Check TTL
TTL jwt:session:eyJhbGciOiJIUzI1NiIs...
```

### Check Revoked Tokens

```bash
# List all revoked tokens
KEYS jwt:revoked:*

# Count revoked tokens
EVAL "return #redis.call('keys', 'jwt:revoked:*')" 0

# Check if token is revoked
GET jwt:revoked:eyJhbGciOiJIUzI1NiIs...
```

### Flush All Sessions (Emergency)

```bash
# Delete all jwt keys
EVAL "local keys = redis.call('keys', 'jwt:*'); for i=1,#keys,5000 do redis.call('del', unpack(keys, i, math.min(i+4999, #keys))) end return keys" 0

# Or restart Redis (development only)
docker restart sunshine-redis
```

---

## Common Issues

### 1. Redis Connection Refused

**Error:**
```
dial tcp 127.0.0.1:6379: connect: connection refused
```

**Solution:**
```bash
# Start Redis
docker compose -f docker/docker-compose.infra.yml up -d sunshine-redis

# Check status
docker ps | grep redis
```

### 2. Token Always Invalid

**Causes:**
- JWT_SECRET changed
- Redis cleared/restarted
- Token expired

**Debug:**
```bash
# Check if session exists
redis-cli GET jwt:session:{token}

# Check if revoked
redis-cli GET jwt:revoked:{token}

# Check backend logs
docker logs sunshine-backend
```

### 3. Session Not Found After Login

**Causes:**
- Redis store failed
- Redis connection issue

**Debug:**
```go
// Add logging in jwt_service.go
func (s *JWTService) storeSession(token string, expiresAt time.Time) error {
    log.Printf("Storing session: %s (TTL: %v)", token[:20], time.Until(expiresAt))
    // ...
}
```

### 4. Multiple Logins Same User

**Current Behavior:** All sessions active

**If you want single session:**
```go
// Before generating new token
s.revokeUserSessions(username)
```

---

## API Examples

### Login

```bash
curl -X POST http://10.10.10.68:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "AccUser": "67165",
    "AccPass": "19061",
    "rememberMe": false
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "account": {
    "id": 1,
    "username": "67165",
    "first_name": "Test",
    "last_name": "User"
  }
}
```

### Protected Request

```bash
curl -X GET http://10.10.10.68:3008/motorcycles \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Logout

```bash
curl -X POST http://10.10.10.68:3008/auth/logout \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
{
  "message": "logged out"
}
```

---

## Summary

**Key Points:**

1. **JWT for Authentication** - Stateless token with user claims
2. **Redis for Session Management** - Track active/revoked tokens
3. **Two Redis Keys** - `jwt:session:{token}` and `jwt:revoked:{token}`
4. **Automatic TTL** - Redis auto-deletes expired keys
5. **Three-step Validation** - Check revoked → Verify signature → Check session
6. **Logout = Revoke** - Add to blacklist, delete session
7. **Performance** - Minimal overhead (~2.5ms per request)

**Dependencies:**
- Redis must be running (hard dependency)
- Backend won't start without Redis connection
- All protected routes require valid token in Redis

**Files:**
- `services/auth/jwt_service.go` - JWT operations
- `database/redis.go` - Redis connection
- `middleware/auth.go` - Auth middleware
- `.env` - JWT_SECRET and REDIS_URL
