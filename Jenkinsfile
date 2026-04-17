pipeline {
    agent any

    environment {
        BACKEND_IMAGE = "sunshine-backend:latest"
        FRONTEND_IMAGE = "sunshine-frontend:latest"
        DEPLOY_DIR = "/home/ukhbox/sunshine"
        POSTGRES_HOST_PORT = "55432"
    }

    stages {
        stage('Build') {
            parallel {
                stage('Build Backend') {
                    steps {
                        script {
                            echo "Building Backend Image..."
                            sh "docker build --pull --no-cache -f backend/Dockerfile -t ${BACKEND_IMAGE} backend"
                        }
                    }
                }
                stage('Build Frontend') {
                    steps {
                        script {
                            echo "Building Frontend Image..."
                            sh "docker build --pull --no-cache -f frontend/Dockerfile -t ${FRONTEND_IMAGE} frontend"
                        }
                    }
                }
            }
        }

        stage('Deploy') {
            steps {
                script {
                    dir('docker') {
                        // สร้างเครือข่าย
                        sh "docker network create sunshine 2>/dev/null || true"
                        
                        // หยุดและลบ prometheus container ก่อน
                        echo "หยุดและลบ prometheus container"
                        sh "docker stop sunshine-prometheus 2>/dev/null || true"
                        sh "docker rm -f sunshine-prometheus 2>/dev/null || true"
                        
                        // ทำความสะอาด prometheus directories ที่อาจจะถูกสร้างผิดพลาด
                        echo "ตรวจสอบและแก้ไข prometheus files"
                        sh '''
                            echo "ตรวจสอบ prometheus directory structure:"
                            ls -la prometheus/ || true
                            
                            # ลบ directories ที่ชื่อเหมือนไฟล์
                            if [ -d prometheus/prometheus.yml ]; then
                                echo "พบ prometheus.yml เป็น directory - ลบออก"
                                rm -rf prometheus/prometheus.yml
                            fi
                            if [ -d prometheus/alerts.yml ]; then
                                echo "พบ alerts.yml เป็น directory - ลบออก"
                                rm -rf prometheus/alerts.yml
                            fi
                            
                            # สร้างไฟล์ถ้ายังไม่มี
                            if [ ! -f prometheus/prometheus.yml ]; then
                                echo "สร้างไฟล์ prometheus.yml ใหม่"
                                touch prometheus/prometheus.yml
                            fi
                            if [ ! -f prometheus/alerts.yml ]; then
                                echo "สร้างไฟล์ alerts.yml ใหม่"
                                touch prometheus/alerts.yml
                            fi
                            
                            echo "หลังแก้ไข:"
                            ls -la prometheus/
                        '''
                        
                        // Deploy Infrastructure
                        sh "docker compose -f docker-compose.infra.yml up -d --pull missing --force-recreate prometheus"
                        
                        echo "เริ่ม deploy branch=${env.BRANCH_NAME} commit=${env.GIT_COMMIT}"
                        
                        // รอฐานข้อมูลพร้อม
                        echo "รอฐานข้อมูล..."
                        sh '''
                            for i in {1..30}; do
                                docker exec sunshine-postgres pg_isready -U sun >/dev/null 2>&1 && \\
                                docker exec sunshine-mysql mysqladmin ping -h localhost -u sun -psun >/dev/null 2>&1 && \\
                                docker exec sunshine-redis redis-cli ping >/dev/null 2>&1 && \\
                                echo "ฐานข้อมูลพร้อมแล้ว" && break
                                echo "รอฐานข้อมูล... ($i/30)"
                                sleep 2
                            done
                        '''
                        
                        // เชื่อมต่อเครือข่าย
                        echo "เชื่อมต่อเครือข่าย sunshine"
                        sh "docker network connect sunshine sunshine-postgres 2>/dev/null || true"
                        sh "docker network connect sunshine sunshine-mysql 2>/dev/null || true"
                        sh "docker network connect sunshine sunshine-redis 2>/dev/null || true"
                        
                        // ลบคอนเทนเนอร์เก่า
                        echo "ลบคอนเทนเนอร์เก่า"
                        sh "docker compose -f docker-compose.backend.yml down 2>/dev/null || true"
                        sh "docker compose -f docker-compose.frontend.yml down 2>/dev/null || true"
                        
                        // ตรวจสอบไฟล์ .env
                        echo "ตรวจสอบ backend/.env"
                        sh '''
                            if [ ! -f ../backend/.env ]; then
                                echo "ERROR: ไม่พบไฟล์ ${DEPLOY_DIR}/backend/.env บนเครื่องปลายทางสำหรับ deploy"
                                exit 1
                            fi
                            echo "พบไฟล์ ${DEPLOY_DIR}/backend/.env"
                            grep -E '^PORT=' ../backend/.env || echo "PORT ไม่ได้ระบุใน .env จะใช้ค่าจาก compose"
                        '''
                        
                        // เริ่ม backend
                        echo "เริ่ม backend"
                        sh "docker compose -f docker-compose.backend.yml up -d --force-recreate"
                        
                        // เริ่ม frontend
                        echo "เริ่ม frontend"
                        sh "docker compose -f docker-compose.frontend.yml up -d --force-recreate frontend"
                        
                        // สรุป backend
                        echo "สรุป backend"
                        sh "docker exec sunshine-backend /bin/sh -c 'echo PORT=\$(printenv PORT)' || echo 'ไม่สามารถอ่าน PORT ได้'"
                        
                        // สรุป frontend
                        echo "สรุป frontend"
                        sh "docker exec sunshine-frontend /bin/sh -c 'printenv VITE_BACKEND_URL || true' | sed 's/^/VITE_BACKEND_URL=/' || true"
                        
                        // แสดงพอร์ต
                        echo "พอร์ตที่เปิดใช้งาน"
                        sh "docker ps --format 'table {{.Names}}\\t{{.Status}}\\t{{.Ports}}' | grep sunshine || true"
                    }
                }
            }
        }

        stage('Verification') {
            steps {
                script {
                    echo "รอ backend เริ่มทำงาน"
                    sleep 10
                    
                    echo "ตรวจสอบ backend"
                    sh "curl -sf http://localhost:3008/health && echo 'Backend พร้อมใช้งาน' || echo 'Backend มีปัญหา'"
                    
                    echo "ตรวจสอบ frontend"
                    sh "curl -sf http://localhost:3009 -o /dev/null && echo 'Frontend พร้อมใช้งาน' || echo 'Frontend มีปัญหา'"
                    
                    echo "log backend ล่าสุด"
                    sh "docker logs sunshine-backend --tail=20"
                    
                    echo "log frontend ล่าสุด"
                    sh "docker logs sunshine-frontend --tail=20"
                }
            }
        }
    }

    post {
        always {
            echo "Pipeline finished."
        }
        success {
            echo "Deployment successful!"
        }
        failure {
            echo "Deployment failed. Check logs."
        }
    }
}
