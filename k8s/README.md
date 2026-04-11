# Kubernetes Setup - Sunshine Backend

ระบบฐานข้อมูลบน Kubernetes พร้อม PostgreSQL, MySQL, pgAdmin และ phpMyAdmin

## � Services

| Service | Type | Port | Credentials |
|---------|------|------|-------------|
| PostgreSQL | Database | 30432 | user: `sun`, pass: `sun` |
| MySQL | Database | 30306 | user: `sun`, pass: `sun` |
| pgAdmin 4 | PG Management | 30050 | `sun@sunshine.local` / `sun` |
| phpMyAdmin | MySQL Management | 30080 | `sun` / `sun` |
| **Prometheus** | Monitoring | 30090 | - |
| **Grafana** | Dashboard | 30030 | `sun` / `sun` |
| **Kafka** | Message Queue | 30092 | - |

## Prerequisites

เลือกอย่างใดอย่างหนึ่ง:

### Option 1: Docker Desktop (แนะนำสำหรับ Windows)
1. ติดตั้ง [Docker Desktop](https://www.docker.com/products/docker-desktop)
2. เปิด Kubernetes: Settings → Kubernetes → Enable Kubernetes
3. รอจน status เป็น "Kubernetes is running"

### ตรวจสอบว่า kubectl ใช้งานได้
```powershell
kubectl version --client
kubectl cluster-info
```

## 🚀 การ Deploy

### 1. สร้าง Namespace และ Secrets
```powershell
cd k8s

# สร้าง namespace
kubectl apply -f namespace.yaml

# สร้าง secrets (credentials)
kubectl apply -f secrets.yaml
```

### 2. สร้าง Persistent Volume Claims
```powershell
kubectl apply -f postgres-pvc.yaml
kubectl apply -f mysql-pvc.yaml
kubectl apply -f pgadmin-pvc.yaml
```

### 3. Deploy Services
```powershell
# Databases
kubectl apply -f postgres-deployment.yaml
kubectl apply -f mysql-deployment.yaml

# Management Tools
kubectl apply -f pgadmin-deployment.yaml
kubectl apply -f phpmyadmin-deployment.yaml

# Monitoring Stack
kubectl apply -f prometheus-deployment.yaml
kubectl apply -f grafana-deployment.yaml

# Message Queue
kubectl apply -f kafka-deployment.yaml
```

### 4. ตรวจสอบสถานะ
```powershell
# ดู pods
kubectl get pods -n sunshine

# ดู services
kubectl get svc -n sunshine

# ดู persistent volume claims
kubectl get pvc -n sunshine

# ดู logs
kubectl logs -n sunshine <pod-name>
```

### หรือ Deploy ทั้งหมดพร้อมกัน
```powershell
kubectl apply -f .
```

## 🌐 การเข้าถึง Services

### NodePort URLs (Docker Desktop / Minikube)

| Service | URL | Credentials |
|---------|-----|-------------|
| PostgreSQL | `localhost:30432` | user: `sun`, pass: `sun` |
| **Prometheus** | http://localhost:30090 | - |
| **Grafana** | http://localhost:30030 | `sun` / `sun` |
| **Kafka** | `localhost:30092` | - |
| MySQL | `localhost:30306` | user: `sun`, pass: `sun` |
| pgAdmin | http://localhost:30050 | `sun@sunshine.local` / `sun` |
| phpMyAdmin | http://localhost:30080 | user: `sun`, pass: `sun` |

### ถ้าใช้ Minikube
```powershell
# ดู IP ของ minikube
minikube ip

# จากนั้นเข้าถึงที่
# http://<minikube-ip>:30050  (pgAdmin)
# http://<minikube-ip>:30080  (phpMyAdmin)
```

### Port Forwarding (ทางเลือก)
```powershell
# PostgreSQL
kubectl port-forward -n sunshine svc/postgres 5432:5432

# MySQL
kubectl port-forward -n sunshine svc/mysql 3306:3306

# pgAdmin
kubectl port-forward -n sunshine svc/pgadmin 5050:80

# phpMyAdmin
kubectl port-forward -n sunshine svc/phpmyadmin 8080:80
```

## 📝 Database URLs สำหรับ Backend

### ใช้ Service Names (ภายใน Kubernetes)
```env
# PostgreSQL
DATABASE__URL=postgres://sun:sun@postgres.sunshine.svc.cluster.local:5432/sunshine
DATABASE__DB_TYPE=postgres

# MySQL
DATABASE__URL=mysql://sun:sun@mysql.sunshine.svc.cluster.local:3306/sunshine
DATABASE__DB_TYPE=mysql
```

### ใช้ NodePort (จาก host machine)
```env
# PostgreSQL
DATABASE__URL=postgres://sun:sun@localhost:30432/sunshine
DATABASE__DB_TYPE=postgres

# MySQL
DATABASE__URL=mysql://sun:sun@localhost:30306/sunshine
DATABASE__DB_TYPE=mysql
```

## 🔧 Management Commands

### ดู Resources
```powershell
# ดูทุกอย่างใน namespace
kubectl get all -n sunshine

# ดู pods พร้อม details
kubectl describe pods -n sunshine

# ดู logs แบบ real-time
kubectl logs -f -n sunshine deployment/postgres
kubectl logs -f -n sunshine deployment/mysql
```

### Restart Deployments
```powershell
kubectl rollout restart deployment/postgres -n sunshine
kubectl rollout restart deployment/mysql -n sunshine
kubectl rollout restart deployment/pgadmin -n sunshine
kubectl rollout restart deployment/phpmyadmin -n sunshine
```

### Scale Replicas (ถ้าต้องการ)
```powershell
kubectl scale deployment/postgres --replicas=2 -n sunshine
```

### Execute Commands in Pods
```powershell
# PostgreSQL
kubectl exec -it -n sunshine deployment/postgres -- psql -U sun -d sunshine

# MySQL
kubectl exec -it -n sunshine deployment/mysql -- mysql -u sun -p sunshine
```

## 🗑️ ลบ Resources

### ลบทีละ Service
```powershell
kubectl delete -f phpmyadmin-deployment.yaml
kubectl delete -f pgadmin-deployment.yaml
kubectl delete -f mysql-deployment.yaml
kubectl delete -f postgres-deployment.yaml
```

### ลบทั้งหมด
```powershell
kubectl delete namespace sunshine
```

### ลบ PVCs (ข้อมูลจะหายด้วย!)
```powershell
kubectl delete pvc -n sunshine --all
```

## 📊 Monitoring

### ดู Resource Usage
```powershell
# CPU และ Memory ของ pods
kubectl top pods -n sunshine

# Metrics ของ nodes
kubectl top nodes
```

### Dashboard (ถ้าใช้ Minikube)
```powershell
minikube dashboard
```

## 🔐 Secrets Management

ดู secrets (encoded ด้วย base64):
```powershell
kubectl get secrets -n sunshine
kubectl describe secret db-credentials -n sunshine
```

แก้ไข secrets:
```powershell
kubectl edit secret db-credentials -n sunshine
```

สร้าง secret จาก command line:
```powershell
kubectl create secret generic db-credentials `
  --from-literal=postgres-user=newuser `
  --from-literal=postgres-password=newpass `
  -n sunshine
```

## 🛠️ Troubleshooting

### Pod ไม่ start
```powershell
# ดู events
kubectl get events -n sunshine --sort-by='.lastTimestamp'

# ดู describe
kubectl describe pod -n sunshine <pod-name>

# ดู logs
kubectl logs -n sunshine <pod-name>
```

### PVC ไม่ถูก bound
```powershell
# ตรวจสอบ PVCs
kubectl get pvc -n sunshine

# ตรวจสอบ PVs
kubectl get pv

# ดู StorageClass
kubectl get storageclass
```

### Service ไม่เข้าถึงได้
```powershell
# ตรวจสอบ endpoints
kubectl get endpoints -n sunshine

# Test connectivity
kubectl run -it --rm debug --image=busybox --restart=Never -n sunshine -- sh
# จากนั้นใน shell: wget -O- http://postgres:5432
```

## 📚 เพิ่มเติม

### Deploy Backend ใน Kubernetes
สร้าง `backend-deployment.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: sunshine
spec:
  replicas: 2
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: sunshine-backend:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE__URL
          value: postgres://sun:sun@postgres:5432/sunshine
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: jwt-secret
              key: secret
```

### Ingress (ถ้าต้องการ expose ออกภายนอก)
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: sunshine-ingress
  namespace: sunshine
spec:
  rules:
  - host: pgadmin.local
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: pgadmin
            port:
              number: 80
```

## 🎯 Production Best Practices

1. **ใช้ StatefulSet แทน Deployment** สำหรับ databases
2. **ตั้ง Resource Limits/Requests** อย่างเหมาะสม
3. **ใช้ External Secrets Operator** แทนการ hardcode secrets
4. **Setup Backup Jobs** สำหรับ databases
5. **ใช้ Network Policies** เพื่อจำกัดการเข้าถึง
6. **Enable Pod Disruption Budgets**
7. **Setup Monitoring** ด้วย Prometheus + Grafana

## 📞 Quick Reference

```powershell
# ดูทุกอย่าง
kubectl get all -n sunshine

# ดู logs
kubectl logs -f -n sunshine deployment/<name>

# Restart
kubectl rollout restart -n sunshine deployment/<name>

# Delete all
kubectl delete namespace sunshine

# Apply changes
kubectl apply -f <file>.yaml
```

---

**💡 Tips:**
- ใช้ `kubectl get pods -n sunshine -w` เพื่อดู pods แบบ real-time
- ใช้ `kubectl describe` เพื่อดู details และ events
- ใช้ `kubectl logs` เพื่อ debug ปัญหา
- สร้าง alias: `Set-Alias k kubectl` แล้วใช้ `k get pods -n sunshine`
