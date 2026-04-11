# Sunshine Backend API

REST API backend สำหรับระบบ Sunshine

## Architecture

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │ HTTP
┌──────▼──────────────────┐
│   Axum Web Server       │
├─────────────────────────┤
│  Middleware Layer       │
│  - Logging              │
│  - Auth (TODO)          │
│  - CORS (TODO)          │
├─────────────────────────┤
│  Routes & Handlers      │
│  - Health               │
│  - API endpoints        │
├─────────────────────────┤
│  Services Layer         │
│  - Business Logic       │
├─────────────────────────┤
│  Database Layer         │
│  - SQLx (PostgreSQL/    │
│    MySQL)               │
└─────────────────────────┘
```

## Technology Stack

- **Language**: Rust
- **Web Framework**: Axum
- **Async Runtime**: Tokio
- **Database**: PostgreSQL or MySQL with SQLx
- **Serialization**: Serde
- **Logging**: Tracing

## Getting Started

See [README.md](README.md) for installation and usage instructions.
