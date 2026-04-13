.PHONY: help test build deploy clean logs health

help:
	@echo "Sunshine CI/CD Makefile"
	@echo "======================"
	@echo ""
	@echo "Local Development:"
	@echo "  make build-local      - Build backend binary locally"
	@echo "  make test             - Run Go tests"
	@echo "  make lint             - Run linters"
	@echo ""
	@echo "Docker Operations:"
	@echo "  make docker-build     - Build Docker image"
	@echo "  make docker-up        - Start services with docker-compose"
	@echo "  make docker-down      - Stop all services"
	@echo "  make docker-logs      - Show container logs"
	@echo "  make docker-clean     - Remove all containers and volumes"
	@echo ""
	@echo "Deployment:"
	@echo "  make deploy-staging   - Deploy to staging"
	@echo "  make deploy-prod      - Deploy to production"
	@echo ""
	@echo "CI/CD Testing:"
	@echo "  make test-ci          - Run tests for CI pipeline"
	@echo "  make health-check     - Check service health"
	@echo ""

# ========== Local Build ==========
build-local:
	@echo "🔨 Building Go binary..."
	cd backend && CGO_ENABLED=0 go build -o sunshine .
	@echo "✅ Build complete: backend/sunshine"

test:
	@echo "🧪 Running Go tests..."
	cd backend && go test -v ./...

lint:
	@echo "📝 Running linters..."
	cd backend && go vet ./...
	@which golangci-lint > /dev/null && golangci-lint run ./backend || echo "golangci-lint not installed"

# ========== Docker Operations ==========
docker-build:
	@echo "🐳 Building Docker image..."
	docker build -f backend/Dockerfile -t sunshine:latest backend/
	@echo "✅ Docker image built"

docker-up:
	@echo "🚀 Starting services with docker-compose..."
	cd docker && docker compose up -d --build
	@echo "✅ Services started"
	@echo ""
	@echo "Services available at:"
	@echo "  Backend: http://localhost:3000"
	@echo "  Grafana: http://localhost:3001"
	@echo "  Prometheus: http://localhost:9090"
	@echo "  pgAdmin: http://localhost:8081"
	@echo "  phpMyAdmin: http://localhost:8080"

docker-down:
	@echo "🛑 Stopping services..."
	cd docker && docker compose down
	@echo "✅ Services stopped"

docker-logs:
	@echo "📋 Docker logs..."
	cd docker && docker compose logs -f

docker-clean:
	@echo "🗑️  Removing containers and volumes..."
	cd docker && docker compose down -v
	@echo "✅ Cleanup complete"

# ========== Deployment ==========
deploy-staging:
	@echo "🚀 Deploying to staging..."
	@echo "⚠️  This requires SSH access to staging server"
	@echo "Make sure DEPLOY_SSH_KEY and DEPLOY_HOST are configured"
	@read -p "Press enter to continue..." dummy
	# Would be executed by GitLab CI/CD
	@echo "ℹ️  Staging deployment is handled by GitLab CI/CD pipeline"

deploy-prod:
	@echo "🚀 Deploying to production..."
	@echo "⚠️  This is a production deployment!"
	@echo "Make sure you're on main branch and all tests pass"
	@read -p "Type 'yes' to continue: " confirm && [ "$$confirm" = "yes" ] || exit 1
	# Would be executed by GitLab CI/CD
	@echo "ℹ️  Production deployment is handled by GitLab CI/CD pipeline"

# ========== CI/CD Testing ==========
test-ci:
	@echo "🧪 Running CI-like tests..."
	cd backend && go test -v ./... -coverprofile=coverage.out
	@echo "📊 Coverage report:"
	cd backend && go tool cover -func=coverage.out | tail -n 1
	@echo "✅ CI tests complete"

health-check:
	@echo "🏥 Checking service health..."
	@curl -s http://localhost:3000/health && echo "" && echo "✅ Backend is healthy" || echo "❌ Backend is down"
	@curl -s http://localhost:9090/-/healthy > /dev/null && echo "✅ Prometheus is healthy" || echo "❌ Prometheus is down"
	@curl -s http://localhost:3001/api/health > /dev/null && echo "✅ Grafana is healthy" || echo "❌ Grafana is down"

# ========== Utilities ==========
show-config:
	@echo "📋 Current Configuration:"
	@echo "Git Repository: https://gitlab.com/dt.ungkuiheng/sunshine"
	@echo "Deploy Path: /home/ukhbox/sunshine"
	@echo "Docker Compose: ./docker/docker-compose.yml"
	@echo "Backend: ./backend"

setup-ssh:
	@echo "🔑 Setting up SSH for deployment..."
	@echo "Run on deploy server:"
	@echo "  sudo bash setup-deploy-server.sh"

logs:
	@cd docker && docker compose logs -f

pull-images:
	@echo "📥 Pulling latest Docker images..."
	cd docker && docker compose pull

down-orphans:
	@echo "🧹 Removing orphan containers..."
	cd docker && docker compose down --remove-orphans
