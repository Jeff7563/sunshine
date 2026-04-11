# Sunshine Backend

Backend API สำหรับโปรเจกต์ Sunshine เขียนด้วย Rust และ Axum framework

## โครงสร้างโปรเจกต์

```
backend/
├── src/
│   ├── main.rs           # Entry point
│   ├── config/           # Configuration management
│   ├── db/               # Database connection & migrations
│   ├── handlers/         # Request handlers (controllers)
│   ├── middleware/       # Custom middleware
│   ├── models/           # Data models & entities
│   ├── routes/           # API route definitions
│   ├── services/         # Business logic layer
│   └── utils/            # Utility functions
├── tests/                # Integration tests
├── Cargo.toml           # Dependencies
└── README.md
```

## คุณสมบัติ

- ⚡ **Axum** - Web framework ที่เร็วและ type-safe
- 🔄 **Tokio** - Async runtime
- 🗄️ **SQLx** - Async database driver (รองรับ PostgreSQL และ MySQL)
- 📝 **Tracing** - Logging และ diagnostics
- 🔧 **Config** - Configuration management
- ✅ **Serde** - Serialization/deserialization

## การติดตั้ง

### Prerequisites

- Rust 1.75 หรือใหม่กว่า
- PostgreSQL หรือ MySQL (เลือกอย่างใดอย่างหนึ่ง)

### ขั้นตอน

1. Clone repository:
```bash
git clone <repository-url>
cd sunshine/backend
```

2. Build โปรเจกต์:
```bash
cargo build
```

3. Run server:
```bash
cargo run
```

Server จะรันที่ `http://127.0.0.1:3000`

## การใช้งาน

### Environment Variables

```bash
SERVER__HOST=127.0.0.1
SERVER__PORT=3000

# เลือก database type: "postgres" หรือ "mysql"
DATABASE__DB_TYPE=postgres

# PostgreSQL:
DATABASE__URL=postgres://user:password@localhost/sunshine

# หรือ MySQL:
# DATABASE__URL=mysql://user:password@localhost/sunshine

DATABASE__MAX_CONNECTIONS=5

# JWT Secret
JWT_SECRET=your-secret-key-change-in-production
```

### API Endpoints

- `GET /health` - Health check endpoint
- `GET /` - Root endpoint

## การพัฒนา

### Run ในโหมด development:
```bash
cargo watch -x run
```

### Run tests:
```bash
cargo test
```

### Check code:
```bash
cargo clippy
cargo fmt
```

## โครงสร้าง Modules

### handlers/
Controllers สำหรับจัดการ HTTP requests และ responses

### models/
Data structures และ business entities

### services/
Business logic layer - แยก logic ออกจาก handlers

### middleware/
Custom middleware เช่น logging, authentication, CORS

### db/
Database connection pool และ migration scripts

### config/
Configuration management และ environment variables

### utils/
Utility functions และ error handling

## การเพิ่ม Endpoint ใหม่

1. สร้าง model ใน `models/`
2. สร้าง handler ใน `handlers/`
3. สร้าง service (ถ้าจำเป็น) ใน `services/`
4. เพิ่ม route ใน `routes/mod.rs`

## License

[ระบุ license ที่ใช้]
