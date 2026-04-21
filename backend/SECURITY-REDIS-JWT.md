# Redis & JWT Security Implementation

## 🔥 CRITICAL Issues Fixed

### 1. Redis Password Protection
- ✅ Added `requirepass` to Redis configuration
- ✅ Default password: `sunRedis2026!Secure` (configurable via `REDIS_PASSWORD` env)
- ✅ Updated healthcheck to use password authentication
- ✅ Updated backend connection string to include password

### 2. Redis Port Security
- ✅ Changed from `0.0.0.0:6379:6379` to `127.0.0.1:6379:6379`
- ✅ Redis now only accessible from localhost (not exposed to public)
- ✅ Still accessible to other containers via internal Docker network

### 3. Redis Memory Management
- ✅ Set `maxmemory 256mb` to prevent unlimited memory usage
- ✅ Set `maxmemory-policy allkeys-lru` for automatic key eviction
- ✅ Ensures Redis won't crash from memory exhaustion

### 4. JWT Token TTL
- ✅ TTL already implemented correctly for all keys
- ✅ `jwt:active:*` keys use token expiration as TTL
- ✅ `jwt:session:*` keys use token expiration as TTL  
- ✅ `jwt:revoked:*` keys use remaining token lifetime as TTL
- ✅ All TTLs automatically calculated from JWT expiration time

### 5. Backend Connection
- ✅ Already using `sunshine-redis` container name (not localhost)
- ✅ Connection string format: `redis://:password@sunshine-redis:6379/0`

## ⚠️ HIGH Priority Improvements

### 1. Access Token Lifetime
- **OLD:** 24 hours (or 30 days with rememberMe)
- **NEW:** 15 minutes (security best practice)
- **Impact:** Users need to refresh token every 15 minutes
- **Note:** `rememberMe` parameter removed from token generation logic

### 2. Key Structure
- ✅ Already using proper structure:
  - `jwt:active:<user_id>` - stores current active token ID
  - `jwt:session:<token_id>` - stores session metadata (hash)
  - `jwt:revoked:<token_id>` - marks revoked tokens
- ✅ All keys use consistent `jwt:` prefix
- ✅ All SET operations include TTL (via pipeline or SETEX)

### 3. Rate Limiting
- ✅ Created `middleware/rate_limit.go`
- ✅ Implements in-memory rate limiter
- ✅ Applied to `/auth/login` and `/auth/refresh` endpoints
- ✅ Limit: 10 requests per minute per IP address
- ✅ Automatic cleanup to prevent memory leaks

## 🧠 DESIGN Decisions

### Current Architecture: Stateful JWT
- **Approach:** Redis-backed session management
- **Features:**
  - ✅ Single active session per user (new login revokes old token)
  - ✅ Token revocation support (logout works immediately)
  - ✅ Session validation on every request
  - ❌ Not supporting multiple devices (by design - security over convenience)

### Token Strategy
- **Access Token:** 15 minutes (short-lived, in JWT)
- **Refresh Token:** Currently same as access token (can be separated later)
- **Future Enhancement:** Separate refresh token with longer TTL (e.g., 7 days)

## ⚡ PERFORMANCE Optimizations

### 1. No Full Scans
- ✅ No `KEYS *` commands used in code
- ✅ All Redis operations use direct key access (O(1))
- ✅ Using `Exists()` instead of key pattern matching

### 2. Connection Pooling
- ✅ `go-redis` library includes built-in connection pooling
- ✅ Single Redis client instance shared across application
- ✅ Automatic connection management and reuse

### 3. Pipeline Operations
- ✅ Using `TxPipeline()` for multi-key operations
- ✅ Reduces round trips to Redis
- ✅ Used in `replaceActiveSession()` and `revokeByClaims()`

## 🔐 SECURITY Checklist

- ✅ Redis password (`requirepass`)
- ✅ Redis port not public (127.0.0.1 only)
- ✅ JWT secret in environment variable (not in code)
- ✅ Rate limiting on login/refresh endpoints
- ✅ Short access token lifetime (15 minutes)
- ✅ Automatic token revocation on re-login
- ✅ TTL on all Redis keys (no key leaks)
- ✅ Connection string with authentication

## Environment Variables

```env
# Required environment variables (example values - change in production!)
REDIS_PASSWORD=sunRedis2026!Secure
REDIS_URL=redis://:sunRedis2026!Secure@sunshine-redis:6379/0
JWT_SECRET=a/FqXy9o8aepUoLOCxOFS/lXYlWCpvWfieao9lZjDm0=
```

**Generate secure secrets:**
```bash
# Generate JWT secret (32+ bytes)
openssl rand -base64 32

# Generate Redis password
openssl rand -base64 24
```

## Breaking Changes

### ⚠️ Important: Token Lifetime Change

**Before:**
- Access token: 24 hours (or 30 days with rememberMe)
- Users could stay logged in for a full day

**After:**
- Access token: 15 minutes
- Users must refresh token every 15 minutes

**Impact on Frontend:**
1. Must implement automatic token refresh (before 15-minute expiry)
2. Call `/auth/refresh` endpoint when token is about to expire
3. Handle 401 errors and refresh token automatically
4. Consider using interceptor/middleware for automatic refresh

**Recommended Frontend Implementation:**
```javascript
// Check token expiration and refresh if needed
setInterval(() => {
  const token = getToken();
  const decoded = jwtDecode(token);
  const timeUntilExpiry = decoded.exp * 1000 - Date.now();
  
  // Refresh 2 minutes before expiry
  if (timeUntilExpiry < 2 * 60 * 1000) {
    refreshToken();
  }
}, 60 * 1000); // Check every minute
```

## Testing After Deployment

### 1. Verify Redis Password
```bash
# Should fail without password
redis-cli ping
# Error: NOAUTH Authentication required

# Should succeed with password
redis-cli -a sunRedis2026!Secure ping
# PONG
```

### 2. Verify Port Binding
```bash
# Check Redis is not exposed to public
netstat -tulpn | grep 6379
# Should show 127.0.0.1:6379, NOT 0.0.0.0:6379
```

### 3. Verify Rate Limiting
```bash
# Try 11 login requests in 1 minute
for i in {1..11}; do
  curl -X POST http://localhost:3008/auth/login \
    -H "Content-Type: application/json" \
    -d '{"username":"test","password":"test"}'
done
# Request 11 should return 429 Too Many Requests
```

### 4. Verify Token Expiry
```bash
# Login and wait 16 minutes
# Token should be expired and return 401 Unauthorized
```

## Redis Commands (for debugging)

```bash
# Connect to Redis
docker exec -it sunshine-redis redis-cli -a sunRedis2026!Secure

# View all JWT keys
SCAN 0 MATCH jwt:* COUNT 100

# Check TTL of a key
TTL jwt:active:123

# View session data
HGETALL jwt:session:abc123def456

# Check if token is revoked
EXISTS jwt:revoked:abc123def456

# Check Redis memory usage
INFO memory

# Check maxmemory settings
CONFIG GET maxmemory*
```

## Future Enhancements

1. **Separate Refresh Tokens**
   - Create dedicated refresh token with 7-30 day TTL
   - Store refresh tokens separately in Redis
   - Access token only for API calls (15 min)
   - Refresh token only for getting new access tokens (7 days)

2. **Multi-Device Support**
   - Change from single session to session list per user
   - Store array of active sessions
   - Support "logout from all devices"
   - Support "logout from this device"

3. **Redis Sentinel/Cluster**
   - Add Redis replication for high availability
   - Use Redis Sentinel for automatic failover
   - Consider Redis Cluster for horizontal scaling

4. **Advanced Rate Limiting**
   - Use Redis-based rate limiting (instead of in-memory)
   - Different limits for different endpoints
   - User-based rate limiting (not just IP)
   - Sliding window instead of fixed window

## Deployment Steps

1. **Update Environment Variables**
   ```bash
   # On production server
   cd /home/ukhbox/sunshine
   nano backend/.env
   # Add/update:
   # REDIS_PASSWORD=sunRedis2026!Secure
   # REDIS_URL=redis://:sunRedis2026!Secure@sunshine-redis:6379/0
   ```

2. **Rebuild and Restart Services**
   ```bash
   # Stop existing services
   docker compose down
   
   # Remove old Redis data (optional - will logout all users)
   docker volume rm docker_redis_data
   
   # Pull latest code
   git pull origin main
   
   # Rebuild and start
   docker compose up -d --build
   ```

3. **Verify Deployment**
   ```bash
   # Check Redis password
   docker exec sunshine-redis redis-cli -a sunRedis2026!Secure ping
   
   # Check backend logs
   docker logs sunshine-backend -f
   
   # Test login
   curl -X POST http://localhost:3008/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"password"}'
   ```

4. **Monitor System**
   ```bash
   # Check Redis memory
   docker exec sunshine-redis redis-cli -a sunRedis2026!Secure INFO memory
   
   # Check active sessions
   docker exec sunshine-redis redis-cli -a sunRedis2026!Secure \
     --scan --pattern "jwt:active:*" | wc -l
   
   # Check revoked tokens
   docker exec sunshine-redis redis-cli -a sunRedis2026!Secure \
     --scan --pattern "jwt:revoked:*" | wc -l
   ```

## Rollback Plan

If issues occur:

1. **Quick Fix - Increase Token TTL**
   ```go
   // In jwt_service.go, temporarily change:
   expiresAt := now.Add(24 * time.Hour) // Back to 24 hours
   ```

2. **Disable Rate Limiting**
   ```go
   // In handlers/auth/routes.go, remove:
   // rateLimiter := middleware.RateLimitMiddleware(10, time.Minute)
   // auth.POST("/login", rateLimiter, handler.Login)
   auth.POST("/login", handler.Login) // Direct call
   ```

3. **Full Rollback**
   ```bash
   git revert HEAD
   docker compose up -d --build
   ```
