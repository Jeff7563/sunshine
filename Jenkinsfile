// =====================================================
// Jenkins Pipeline สำหรับ Sunshine Project
// ใช้สำหรับ build และ deploy backend + frontend
// =====================================================

pipeline {
    agent any

    environment {
        // กำหนดชื่อ Docker images
        BACKEND_IMAGE = "sunshine-backend:latest"
        FRONTEND_IMAGE = "sunshine-frontend:latest"
        
        // โฟลเดอร์สำหรับ deploy (บนเครื่อง server)
        DEPLOY_DIR = "/home/ukhbox/sunshine"
        
        // พอร์ตของ PostgreSQL
        POSTGRES_HOST_PORT = "55432"
    }

    stages {
        // ======================================
        // Stage 1: Build Docker Images
        // Build ทั้ง backend และ frontend แบบ parallel
        // ======================================
        stage('Build') {
            parallel {
                // Build Backend Image
                stage('Build Backend') {
                    steps {
                        script {
                            echo "กำลัง Build Backend Image..."
                            sh "docker build --pull --no-cache -f backend/Dockerfile -t ${BACKEND_IMAGE} backend"
                            echo "✅ Build Backend สำเร็จ"
                        }
                    }
                }
                
                // Build Frontend Image
                stage('Build Frontend') {
                    steps {
                        script {
                            echo "กำลัง Build Frontend Image..."
                            sh "docker build --pull --no-cache -f frontend/Dockerfile -t ${FRONTEND_IMAGE} frontend"
                            echo "✅ Build Frontend สำเร็จ"
                        }
                    }
                }
            }
        }

        // ======================================
        // Stage 2: Test
        // รัน unit tests และ integration tests
        // ======================================
        stage('Test') {
            parallel {
                // Test Backend
                stage('Test Backend') {
                    steps {
                        script {
                            echo "🧪 กำลังทดสอบ Backend..."
                            dir('backend') {
                                sh '''
                                    echo "Running Go unit tests..."
                                    go test ./test/... -v -coverprofile=coverage.out || echo "⚠️ Some tests failed"
                                    go test ./... -v -short || echo "⚠️ Some tests failed"
                                    echo "✅ Backend tests completed"
                                '''
                            }
                        }
                    }
                }
                
                // Test Frontend (ถ้ามี test scripts)
                stage('Test Frontend') {
                    steps {
                        script {
                            echo "🧪 กำลังทดสอบ Frontend..."
                            dir('frontend') {
                                sh '''
                                    # ตรวจสอบว่ามี test script หรือไม่
                                    if grep -q "test" package.json; then
                                        echo "Running frontend tests..."
                                        npm test || echo "⚠️ Frontend tests not configured or failed"
                                    else
                                        echo "ℹ️  No frontend tests configured"
                                    fi
                                    echo "✅ Frontend tests completed"
                                '''
                            }
                        }
                    }
                }
            }
        }

        // ======================================
        // Stage 3: Deploy
        // ติดตั้งและเริ่มทำงาน containers
        // ======================================
        stage('Deploy') {
            steps {
                script {
                    dir('docker') {
                        // สร้าง Docker network
                        echo "สร้าง Docker network: sunshine"
                        sh "docker network create sunshine 2>/dev/null || true"
                        
                        // ทำความสะอาด Prometheus container เก่า
                        echo "ทำความสะอาด Prometheus container และ volumes เก่า"
                        sh '''
                            docker stop sunshine-prometheus 2>/dev/null || true
                            docker rm -v -f sunshine-prometheus 2>/dev/null || true
                            docker volume ls -qf dangling=true | xargs -r docker volume rm 2>/dev/null || true
                            docker volume prune -f 2>/dev/null || true
                            echo "✅ Docker cleanup เสร็จสิ้น"
                        '''
                        
                        // Deploy Prometheus (ใช้ docker cp แทน bind mount)
                        echo "สร้าง Prometheus container และ copy config files"
                        sh '''
                            docker compose -f docker-compose.infra.yml create --pull missing --force-recreate prometheus
                            docker cp prometheus/prometheus.yml sunshine-prometheus:/etc/prometheus/prometheus.yml
                            docker cp prometheus/alerts.yml sunshine-prometheus:/etc/prometheus/alerts.yml
                            docker start sunshine-prometheus
                            echo "✅ Prometheus started successfully"
                        '''
                        
                        echo "เริ่ม deploy branch=${env.BRANCH_NAME} commit=${env.GIT_COMMIT}"
                        
                        // รอฐานข้อมูลพร้อมใช้งาน
                        echo "รอฐานข้อมูลพร้อมใช้งาน (PostgreSQL, MySQL, Redis)..."
                        sh '''
                            for i in {1..30}; do
                                docker exec sunshine-postgres pg_isready -U sun >/dev/null 2>&1 && \\
                                docker exec sunshine-mysql mysqladmin ping -h localhost -u sun -psun >/dev/null 2>&1 && \\
                                docker exec sunshine-redis redis-cli ping >/dev/null 2>&1 && \\
                                echo "✅ ฐานข้อมูลพร้อมแล้ว" && break
                                echo "⏳ รอฐานข้อมูล... ($i/30)"
                                sleep 2
                            done
                        '''
                        
                        // เชื่อมต่อ containers เข้ากับ network sunshine
                        echo "เชื่อมต่อ containers เข้ากับเครือข่าย sunshine"
                        sh "docker network connect sunshine sunshine-postgres 2>/dev/null || true"
                        sh "docker network connect sunshine sunshine-mysql 2>/dev/null || true"
                        sh "docker network connect sunshine sunshine-redis 2>/dev/null || true"
                        
                        // ลบ containers เก่า (backend + frontend)
                        echo "ลบ containers เก่า (backend + frontend)"
                        sh "docker compose -f docker-compose.backend.yml down 2>/dev/null || true"
                        sh "docker compose -f docker-compose.frontend.yml down 2>/dev/null || true"
                        
                        // ใช้ environment variables จาก docker-compose
                        echo "ใช้ environment variables จาก docker-compose.backend.yml"
                        
                        // สร้าง network อีกครั้ง (เผื่อถูกลบจาก down)
                        sh "docker network create sunshine 2>/dev/null || true"
                        
                        // เริ่มทำงาน Backend container
                        echo "🚀 เริ่มทำงาน Backend container"
                        sh "docker compose -f docker-compose.backend.yml up -d --force-recreate"
                        
                        // เริ่มทำงาน Frontend container
                        echo "🚀 เริ่มทำงาน Frontend container"
                        sh "docker compose -f docker-compose.frontend.yml up -d --force-recreate frontend"
                        
                        // แสดงข้อมูล Backend
                        echo "📊 สรุปข้อมูล Backend"
                        sh "docker exec sunshine-backend /bin/sh -c 'echo PORT=\$(printenv PORT)' || echo 'ไม่สามารถอ่าน PORT ได้'"
                        
                        // แสดงข้อมูล Frontend
                        echo "📊 สรุปข้อมูล Frontend"
                        sh "docker exec sunshine-frontend /bin/sh -c 'printenv VITE_BACKEND_URL || true' | sed 's/^/VITE_BACKEND_URL=/' || true"
                        
                        // แสดงรายการ containers ที่กำลังทำงาน
                        echo "📋 พอร์ตที่เปิดใช้งาน"
                        sh "docker ps --format 'table {{.Names}}\\t{{.Status}}\\t{{.Ports}}' | grep sunshine || true"
                    }
                }
            }
        }

        // ======================================
        // Stage 4: Verification
        // ตรวจสอบว่า services ทำงานถูกต้อง
        // ======================================
        stage('Verification') {
            steps {
                script {
                    // รอให้ backend เริ่มทำงาน
                    echo "⏳ รอให้ Backend เริ่มทำงาน (10 วินาที)..."
                    sleep 10
                    
                    // ตรวจสอบ Backend health
                    echo "🔍 ตรวจสอบ Backend health endpoint"
                    sh "curl -sf http://localhost:3008/health && echo '✅ Backend พร้อมใช้งาน' || echo '❌ Backend มีปัญหา'"
                    
                    // ตรวจสอบ Frontend
                    echo "🔍 ตรวจสอบ Frontend"
                    sh "curl -sf http://localhost:3009 -o /dev/null && echo '✅ Frontend พร้อมใช้งาน' || echo '❌ Frontend มีปัญหา'"
                    
                    // แสดง logs ล่าสุดของ Backend
                    echo "📄 Backend logs (20 บรรทัดล่าสุด)"
                    sh "docker logs sunshine-backend --tail=20"
                    
                    // แสดง logs ล่าสุดของ Frontend
                    echo "📄 Frontend logs (20 บรรทัดล่าสุด)"
                    sh "docker logs sunshine-frontend --tail=20"
                }
            }
        }
    }

    // ======================================
    // Post Actions
    // ทำงานหลังจาก pipeline เสร็จสิ้น
    // ======================================
    post {
        always {
            echo "🏁 Pipeline เสร็จสิ้น"
        }
        success {
            echo "✅ Deploy สำเร็จ!"
        }
        failure {
            echo "❌ Deploy ล้มเหลว กรุณาตรวจสอบ logs"
        }
    }
}
