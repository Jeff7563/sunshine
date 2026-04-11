# Kubernetes Setup - MySQL + phpMyAdmin

MySQL Database และ phpMyAdmin Management Tool บน Kubernetes

## 📦 Services

| Service | Type | Port | Credentials |
|---------|------|------|-------------|
| MySQL | Database | 30306 | user: `sun`, pass: `sun` |
| phpMyAdmin | Management | 30080 | user: `sun`, pass: `sun` |

## ✅ Prerequisites

ต้องมี Kubernetes cluster พร้อมใช้งาน:

### Docker Desktop (แนะนำสำหรับ Windows)
1. ติดตั้ง [Docker Desktop](https://www.docker.com/products/docker-desktop)
2. เปิด Kubernetes: Settings → Kubernetes → Enable Kubernetes
3. รอจน status เป็น "Kubernetes is running"

### ตรวจสอบว่า kubectl ใช้งานได้
```powershell
kubectl version --client
kubectl cluster-info
```

## 🚀 การ Deploy

### วิธีที่ 1: ใช้ Script (ง่ายที่สุด)
```powershell
cd k8s
.\deploy.ps1
```

### วิธีที่ 2: Deploy ทีละขั้นตอน
```powershell
cd k8s

# 1. สร้าง namespace
kubectl apply -f namespace.yaml

# 2. สร้าง secrets
kubectl apply -f secrets.yaml

# 3. สร้าง PVC
kubectl apply -f mysql-pvc.yaml

# 4. Deploy MySQL
kubectl apply -f mysql-deployment.yaml

# 5. Deploy phpMyAdmin
kubectl apply -f phpmyadmin-deployment.yaml
```

### วิธีที่ 3: Deploy ทั้งหมดพร้อมกัน
```powershell
cd k8s
kubectl apply -f .
```

## 🔍 ตรวจสอบสถานะ

```powershell
# ดู pods
kubectl get pods -n sunshine

# ดู services
kubectl get svc -n sunshine

# ดู logs
kubectl logs -n sunshine deployment/mysql
kubectl logs -n sunshine deployment/phpmyadmin

# ดู events (ถ้ามีปัญหา)
kubectl get events -n sunshine --sort-by='.lastTimestamp'
```

## 🌐 การเข้าถึง Services

### NodePort URLs (Docker Desktop)

| Service | URL | Credentials |
|---------|-----|-------------|
| MySQL | `localhost:30306` | user: `sun`, pass: `sun` |
| phpMyAdmin | http://localhost:30080 | user: `sun`, pass: `sun` |

### เชื่อมต่อจาก Backend (ภายใน Kubernetes)
```env
DATABASE_URL=mysql://sun:sun@mysql.sunshine.svc.cluster.local:3306/sunshine
```

### เชื่อมต่อจาก Host Machine
```env
DATABASE_URL=mysql://sun:sun@localhost:30306/sunshine
```

## 🔧 การจัดการ

### Restart Deployments
```powershell
kubectl rollout restart deployment/mysql -n sunshine
kubectl rollout restart deployment/phpmyadmin -n sunshine
```

### Scale Replicas
```powershell
kubectl scale deployment/mysql --replicas=1 -n sunshine
```

### Execute MySQL Commands
```powershell
# เข้า MySQL shell
kubectl exec -it -n sunshine deployment/mysql -- mysql -u sun -psun sunshine

# หรือรัน query โดยตรง
kubectl exec -it -n sunshine deployment/mysql -- mysql -u sun -psun -e "SHOW DATABASES;"
```

### Backup Database
```powershell
# Export database
kubectl exec -n sunshine deployment/mysql -- mysqldump -u sun -psun sunshine > backup.sql

# Import database
kubectl exec -i -n sunshine deployment/mysql -- mysql -u sun -psun sunshine < backup.sql
```

## 🗑️ ลบ Resources

### ลบแบบปลอดภัย (ถาม confirmation)
```powershell
.\delete.ps1
```

### ลบทั้งหมดทันที
```powershell
kubectl delete namespace sunshine
```

### ลบเฉพาะ PVC (ลบข้อมูลด้วย!)
```powershell
kubectl delete pvc -n sunshine --all
```

## 📝 Database Configuration สำหรับ Backend

อัพเดทไฟล์ `backend/.env`:

```env
# MySQL Configuration
DATABASE_URL=mysql://sun:sun@localhost:30306/sunshine
PORT=3000
JWT_SECRET=your-secret-key-min-32-characters-long!!
```

อัพเดท `backend/database/database.go` เพื่อรองรับ MySQL:

```go
import (
    _ "github.com/go-sql-driver/mysql"  // แทน github.com/lib/pq
)

// ใน Connect function
DB, err = sql.Open("mysql", databaseURL)
```

ติดตั้ง MySQL driver:
```powershell
cd backend
go get github.com/go-sql-driver/mysql
```

## 🛠️ Troubleshooting

### Pod ไม่ start
```powershell
# ดู pod details
kubectl describe pod -n sunshine <pod-name>

# ดู logs
kubectl logs -n sunshine <pod-name>

# ดู events
kubectl get events -n sunshine
```

### PVC ไม่ bind
```powershell
kubectl get pvc -n sunshine
kubectl get pv
kubectl describe pvc mysql-pvc -n sunshine
```

### ไม่สามารถเข้าถึง Service
```powershell
# ตรวจสอบ endpoints
kubectl get endpoints -n sunshine

# Port forward (ทางเลือก)
kubectl port-forward -n sunshine svc/mysql 3306:3306
kubectl port-forward -n sunshine svc/phpmyadmin 8080:80
```

### MySQL Connection Refused
```powershell
# ตรวจสอบว่า pod พร้อม
kubectl get pods -n sunshine

# ทดสอบเชื่อมต่อภายใน cluster
kubectl run -it --rm debug --image=mysql:8.0 --restart=Never -n sunshine -- mysql -h mysql -u sun -psun
```

## 🎯 Production Best Practices

⚠️ **โปรดใช้สำหรับ development เท่านั้น!**

สำหรับ production ควร:
1. ใช้ **StatefulSet** แทน Deployment
2. ตั้ง **Resource Limits** ที่เหมาะสม
3. ใช้ **StorageClass** ที่เหมาะกับ cloud provider
4. ตั้ง **Backup Schedule** ด้วย CronJob
5. ใช้ **Secrets Management** เช่น Vault, Sealed Secrets
6. เปิด **SSL/TLS** สำหรับ MySQL connection
7. ตั้ง **Network Policies** เพื่อจำกัดการเข้าถึง

## 📞 Quick Reference

```powershell
# Deploy
.\deploy.ps1

# Check status
kubectl get all -n sunshine

# View logs
kubectl logs -f -n sunshine deployment/mysql

# Access MySQL
kubectl exec -it -n sunshine deployment/mysql -- mysql -u sun -psun

# Delete all
.\delete.ps1
```

---

**💡 Tips:**
- ใช้ `kubectl get pods -n sunshine -w` เพื่อดู pods แบบ real-time
- ใช้ `kubectl logs -f` เพื่อดู logs แบบ streaming
- phpMyAdmin อาจใช้เวลาสักครู่ในการ start ครั้งแรก
