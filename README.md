# Sunshine

[![Version](https://img.shields.io/badge/version-2.0.1-blue.svg)](CHANGELOG.md)
[![Go](https://img.shields.io/badge/Go-1.21+-00ADD8.svg)](https://golang.org)
[![React](https://img.shields.io/badge/React-18.3+-61DAFB.svg)](https://reactjs.org)

ระบบจัดการมอเตอร์ไซค์ แยกเป็น backend API, frontend web app, และ infrastructure สำหรับ database และ session store

> ** Version 2.0**: Menu system refactored to 100% database-driven architecture. See [CHANGELOG.md](CHANGELOG.md) for migration guide.

## Project Structure

ดูภาพรวมโครงสร้างโฟลเดอร์, feature domains, API layer และ routing ได้ที่ [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)

## Stack

- Backend: Go, Gin, GORM
- Frontend: React, Vite, Tailwind CSS
- Database: PostgreSQL
- Authentication: Intranet API (JWT tokens)
- Session store: Redis
- Deployment: Docker Compose + GitLab CI/CD

## Services And Ports

| Service | Default URL / Port | Notes |
|---------|---------------------|-------|
| Backend API | http://10.10.10.68:3008 | REST API หลัก |
| Frontend | http://10.10.10.68:3009 | React app |
| pgAdmin | http://10.10.10.68:8081 | sun@sun.com / sun |
| PostgreSQL | 10.10.10.68:5432 | database `sunshine` |
| Redis | 10.10.10.68:6379 | JWT session / revoke store |

## Architecture

```text
Frontend (React/Vite)
        |
        v
Backend API (Gin)
        |
        +--> PostgreSQL  (business data + menu definitions)
        +--> MySQL       (account/auth source)
        +--> Redis       (active/revoked JWT state) + user accounts)
        +--> Intranet API (JWT token verification
