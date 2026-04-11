# Sunshine API - Golang Gin Backend

Backend API ด้วย Golang Gin framework พร้อม JWT Authentication และ PostgreSQL

## Features

- ✅ JWT Authentication (HS256)
- ✅ User Registration & Login
- ✅ Password Hashing (bcrypt)
- ✅ PostgreSQL Database
- ✅ RESTful API
- ✅ Middleware Authentication
- ✅ Environment Configuration

## Project Structure

```
sunshine/
├── main.go              # Entry point
├── config/
│   └── config.go       # Configuration loader
├── database/
│   └── database.go     # Database connection & schema
├── models/
│   └── user.go         # User model & functions
├── handlers/
│   └── auth.go         # Auth endpoints handlers
├── middleware/
│   └── auth.go         # JWT middleware
├── .env                # Environment variables
└── go.mod              # Go dependencies
```
