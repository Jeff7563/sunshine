# Sunshine CI/CD Setup Guide

## 📋 ขั้นตอนการตั้งค่า GitLab CI/CD

### 1. ตั้งค่าตัวแปร Environment ใน GitLab

ไปที่ Settings → CI/CD → Variables แล้วเพิ่มตัวแปรต่อไปนี้:

#### สำหรับ Deploy SSH
```
DEPLOY_SSH_KEY         | Private SSH key สำหรับ deploy server
DEPLOY_HOST_KEY        | Public host key (output of `ssh-keyscan deploy.host`)
DEPLOY_USER            | SSH username (เช่น root หรือ ubuntu)
DEPLOY_HOST            | IP/hostname ของ deploy server
```

### 2. สร้าง SSH Key สำหรับ Deploy

บน deploy server:
```bash
# สร้าง SSH key pair
ssh-keygen -t rsa -b 4096 -f /home/ukhbox/.ssh/gitlab-ci

# อ่าน private key และเก็บใน DEPLOY_SSH_KEY
cat /home/ukhbox/.ssh/gitlab-ci

# อ่าน public key และเพิ่มเข้า authorized_keys
cat /home/ukhbox/.ssh/gitlab-ci.pub >> /home/ukhbox/.ssh/authorized_keys
chmod 600 /home/ukhbox/.ssh/authorized_keys
```

### 3. สร้าง Host Key

บนเครื่องที่รัน CI/CD:
```bash
ssh-keyscan your-deploy-server.com
```

### 4. เตรียม Deploy Path

บน deploy server (manual once):
```bash
mkdir -p /home/ukhbox/sunshine
mkdir -p /home/ukhbox/sunshine-staging
cd /home/ukhbox/sunshine
# Make sure docker-compose.yml exists
```

## 🔄 Pipeline Stages

### Test Stage
- รัน `go test` และ `go vet` บน merge requests และ main/develop branch
- ตรวจจับ code quality issues

### Build Stage
- **test:go**: ทดสอบ Go code
- **build:backend**: Compile Go binary
- **build:docker**: สร้าง Docker image และ push ไป registry

### Deploy Stage
- **deploy:staging**: Auto deploy ไปยัง staging บน develop branch
- **deploy:production**: Manual deploy ไปยัง production บน main branch

## 🚀 Deployment Flow

### สำหรับ Develop Branch (Staging)
```
develop push
    ↓
- Test (go test)
- Build (compile + docker image)
- Deploy Staging (auto)
```

### สำหรับ Main Branch (Production)
```
main push
    ↓
- Test (go test)
- Build (compile + docker image)
- Deploy Production (manual - click "Play" button)
```

## 🔍 Verify Deployment

หลังจาก deploy เสร็จ ระบบจะ:
1. Sync source code ไปยัง `/home/ukhbox/sunshine/`
2. รัน `docker compose up -d --build`
3. ตรวจสอบ health check ที่ `/health` endpoint
4. ถ้า health check ล้มเหลว deployment จะ fail

## ⚠️ Important

- ตรวจสอบว่า docker daemon รันอยู่บน deploy server
- ตรวจสอบ SSH connectivity ก่อน trigger pipeline
- เก็บ private key ในที่ปลอดภัย (set ใน CI/CD Variables เท่านั้น)
- `.env` file ไม่จะถูก sync (สร้างด้วยตนเองบน deploy server)

## 📊 Docker Registry Setup (Optional)

ถ้าต้องการใช้ private registry:

```bash
# สร้าง deploy token ใน GitLab
# จากนั้น set:
REGISTRY_USERNAME | GitLab deploy token username
REGISTRY_PASSWORD | GitLab deploy token password
```

## 🛠️ Troubleshooting

### SSH Connection Failed
```bash
# ทดสอบ SSH connection
ssh -i /path/to/key username@host
```

### Docker Build Failed
```bash
# ตรวจสอบ Dockerfile
docker build -f backend/Dockerfile backend/

# ตรวจสอบ dependencies
cd backend && go mod verify
```

### Deployment Timeout
- เพิ่ม timeout ใน CI/CD configuration
- ตรวจสอบ network connectivity
- ตรวจสอบ docker pull speed
