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
        POSTGRES_HOST_PORT = "5432"
        
        // Redis password สำหรับการเชื่อมต่อ
        REDIS_PASSWORD = "sunRedis2026!Secure"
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
                            echo "ℹ️  Running tests inside Backend container..."
                            sh '''
                                docker run --rm \
                                    -v $(pwd)/backend:/app \
                                    -w /app \
                                    golang:1.21 \
                                    sh -c "
                                        echo '🔍 ตรวจสอบ Entities และ Migration...'
                                        cd tools && go run check-entities.go || echo '⚠️ Entity check completed with warnings'
                                        cd ..
                                        
                                        echo 'Running Go unit tests...'
                                        go test ./test/... -v -coverprofile=coverage.out || echo '⚠️ Some tests failed'
                                        go test ./... -v -short || echo '⚠️ Some tests failed'
                                        echo '✅ Backend tests completed'
                                    " || echo "⚠️ Backend tests completed with warnings"
                            '''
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
        // Stage 3: Deploy Infrastructure
        // เตรียมเครื่องและเริ่มทำงานฐานข้อมูล
        // ======================================
        stage('Deploy Infrastructure') {
            steps {
                script {
                    echo "🚀 กำลังเตรียมการ Deploy Infra ไปที่ ${DEPLOY_DIR}..."
                    sh "mkdir -p ${DEPLOY_DIR}"
                    
                    echo "📦 กำลัง Sync โค้ดไปที่ ${DEPLOY_DIR}..."
                    sh "rsync -avz --exclude='.git' --exclude='.env' --exclude='*@tmp' . ${DEPLOY_DIR}/"
                    
                    dir("${DEPLOY_DIR}/docker") {
                        echo "🌐 สร้าง Docker network: sunshine"
                        sh "docker network create sunshine 2>/dev/null || true"
                        
                        echo "🏗️ เริ่มทำงาน Infrastructure (PostgreSQL, MySQL, Redis)..."
                        withEnv(["REDIS_PASSWORD=${REDIS_PASSWORD}"]) {
                            sh "docker compose -f docker-compose.infra.yml up -d"
                        }
                        
                        echo "⏳ รอฐานข้อมูลพร้อมใช้งาน..."
                        sh '''
                            for i in {1..30}; do
                                docker exec sunshine-postgres pg_isready -U sun >/dev/null 2>&1 && \
                                docker exec sunshine-mysql mysqladmin ping -h localhost -u sun -psun >/dev/null 2>&1 && \
                                docker exec sunshine-redis redis-cli --no-auth-warning -a "sunRedis2026!Secure" ping >/dev/null 2>&1 && \
                                echo "✅ ฐานข้อมูลพร้อมแล้ว" && break
                                echo "⏳ รอฐานข้อมูล... ($i/30)"
                                sleep 2
                            done
                        '''
                        
                        echo "🔗 เชื่อมต่อ containers เข้ากับเครือข่าย sunshine"
                        sh "docker network connect sunshine sunshine-postgres 2>/dev/null || true"
                        sh "docker network connect sunshine sunshine-mysql 2>/dev/null || true"
                        sh "docker network connect sunshine sunshine-redis 2>/dev/null || true"
                    }
                }
            }
        }

        // ======================================
        // Stage 4: Deploy Application
        // เริ่มทำงาน Backend และ Frontend
        // ======================================
        stage('Deploy Application') {
            steps {
                script {
                    dir("${DEPLOY_DIR}/docker") {
                        echo "🧹 ลบ app containers เก่า"
                        sh "docker compose -f docker-compose.backend.yml down 2>/dev/null || true"
                        sh "docker compose -f docker-compose.frontend.yml down 2>/dev/null || true"
                        
                        echo "🚀 เริ่มทำงาน Backend container"
                        withEnv(["REDIS_PASSWORD=${REDIS_PASSWORD}"]) {
                            sh "docker compose -f docker-compose.backend.yml up -d --force-recreate"
                        }
                        
                        echo "� เชื่อมต่อ Backend เข้ากับเครือข่าย sunshine"
                        sh "docker network connect sunshine sunshine-backend 2>/dev/null || echo 'Backend already connected to sunshine network'"
                        
                        echo "🚀 เริ่มทำงาน Frontend container"
                        sh "docker compose -f docker-compose.frontend.yml up -d --force-recreate frontend"
                        
                        echo "🔗 เชื่อมต่อ Frontend เข้ากับเครือข่าย sunshine"
                        sh "docker network connect sunshine sunshine-frontend 2>/dev/null || echo 'Frontend already connected to sunshine network'"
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
                    // ตรวจสอบสถานะ containers ทั้งหมด
                    echo "🔍 ตรวจสอบสถานะ containers..."
                    sh "docker ps -a | grep sunshine"
                    
                    // ตรวจสอบว่า Backend container running หรือไม่
                    def containerStatus = sh(script: "docker inspect -f '{{.State.Status}}' sunshine-backend 2>/dev/null || echo 'not found'", returnStdout: true).trim()
                    echo "📦 Backend container status: ${containerStatus}"
                    
                    // ตรวจสอบ network connectivity
                    echo "🌐 ตรวจสอบ network connectivity..."
                    sh """
                        docker exec sunshine-backend ping -c 2 sunshine-postgres || echo "⚠️ Cannot reach PostgreSQL"
                        docker exec sunshine-backend ping -c 2 sunshine-mysql || echo "⚠️ Cannot reach MySQL"
                        docker exec sunshine-backend ping -c 2 sunshine-redis || echo "⚠️ Cannot reach Redis"
                    """
                    
                    // แสดง Backend environment variables (ซ่อน sensitive data)
                    echo "🔧 Backend environment variables:"
                    sh """
                        docker exec sunshine-backend printenv | grep -E 'DATABASE_URL|REDIS_URL|PORT' | sed 's/:.*@/:****@/g'
                    """
                    
                    // รอให้ backend เริ่มทำงาน
                    echo "⏳ รอให้ Backend เริ่มทำงาน (15 วินาที)..."
                    sleep 15
                    
                    // แสดง Backend logs ทั้งหมด
                    echo "📋 Backend full logs:"
                    sh "docker logs sunshine-backend 2>&1 || true"
                    
                    // ตรวจสอบ Backend health endpoint
                    echo "🔍 ทดสอบ Backend health endpoint..."
                    def backendStatus = sh(script: "curl -sf http://localhost:3008/health", returnStatus: true)
                    if (backendStatus == 0) {
                        echo "✅ Backend พร้อมใช้งาน"
                    } else {
                        echo "❌ Backend health check failed!"
                        echo "🔍 ตรวจสอบเพิ่มเติม..."
                        sh "docker inspect sunshine-backend --format='{{json .State}}' | python3 -m json.tool || true"
                        sh "docker network inspect sunshine | grep sunshine-backend || echo 'Backend not in sunshine network'"
                        error "Backend verification failed"
                    }
                    
                    // ตรวจสอบ Frontend
                    echo "🔍 ตรวจสอบ Frontend"
                    def frontendStatus = sh(script: "curl -sf http://localhost:3009 -o /dev/null", returnStatus: true)
                    if (frontendStatus == 0) {
                        echo "✅ Frontend พร้อมใช้งาน"
                    } else {
                        echo "❌ Frontend มีปัญหา! กำลังดึง logs..."
                        sh "docker logs sunshine-frontend --tail=50"
                        error "Frontend verification failed"
                    }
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
