pipeline {
    agent any

    environment {
        // Variables inspired by .gitlab-ci.yml
        REGISTRY = "registry.gitlab.com"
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

        stage('Deploy Infrastructure') {
            options {
                // Allows us to skip this stage if it's already set up, or make it manual
                timeout(time: 5, unit: 'MINUTES')
            }
            steps {
                input message: 'Deploy Infrastructure?', ok: 'Deploy'
                script {
                    echo "Deploying Infrastructure..."
                    sh "docker network create sunshine 2>/dev/null || true"
                    dir('docker') {
                        sh "docker compose -f docker-compose.infra.yml up -d --pull missing --remove-orphans"
                        sh "docker compose -f docker-compose.infra.yml ps"
                    }
                }
            }
        }

        stage('Deploy Application') {
            steps {
                script {
                    echo "Deploying Application..."
                    dir('docker') {
                        // Create network if not exists (redundant but safe)
                        sh "docker network create sunshine 2>/dev/null || true"
                        
                        echo "Connecting infrastructure to network..."
                        sh "docker network connect sunshine sunshine-postgres 2>/dev/null || true"
                        sh "docker network connect sunshine sunshine-mysql 2>/dev/null || true"
                        sh "docker network connect sunshine sunshine-redis 2>/dev/null || true"

                        echo "Starting backend..."
                        sh "docker compose -f docker-compose.backend.yml up -d --force-recreate"
                        
                        echo "Starting frontend..."
                        sh "docker compose -f docker-compose.frontend.yml up -d --force-recreate frontend"
                    }
                }
            }
        }

        stage('Verification') {
            steps {
                script {
                    echo "Waiting for services to start..."
                    sleep 10
                    
                    echo "Checking health..."
                    sh "curl -sf http://localhost:3008/health && echo 'Backend is UP' || echo 'Backend is DOWN'"
                    sh "curl -sf http://localhost:3009 -o /dev/null && echo 'Frontend is UP' || echo 'Frontend is DOWN'"
                    
                    echo "Container Status:"
                    sh "docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}' | grep sunshine || true"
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
