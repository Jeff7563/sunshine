#!/bin/bash

# Setup script for Sunshine CI/CD deployment target
# Run this on the deploy server to prepare the environment

set -e

echo "🚀 Sunshine CI/CD Deployment Setup"
echo "===================================="

# Check if running as root or with sudo
if [[ $EUID -ne 0 ]]; then
   echo "⚠️  This script should be run as root (use sudo)"
   exit 1
fi

# 1. Create deployment directories
echo "📁 Creating deployment directories..."
mkdir -p /home/ukhbox/sunshine
mkdir -p /home/ukhbox/sunshine-staging
mkdir -p /home/ukhbox/.ssh

chown -R ukhbox:ukhbox /home/ukhbox/sunshine
chown -R ukhbox:ukhbox /home/ukhbox/sunshine-staging
chown -R ukhbox:ukhbox /home/ukhbox/.ssh

chmod 700 /home/ukhbox/.ssh

# 2. Generate SSH key for GitLab CI/CD
echo "🔑 Generating SSH key for GitLab CI/CD..."
if [ ! -f /home/ukhbox/.ssh/gitlab-ci ]; then
    sudo -u ukhbox ssh-keygen -t rsa -b 4096 -f /home/ukhbox/.ssh/gitlab-ci -N ""
    echo "✅ SSH key generated"
else
    echo "ℹ️  SSH key already exists"
fi

# 3. Display private key (needs to be added to GitLab Variables)
echo ""
echo "📋 Copy this private key to GitLab CI/CD Variables (DEPLOY_SSH_KEY):"
echo "=========================================================="
cat /home/ukhbox/.ssh/gitlab-ci
echo "=========================================================="

# 4. Display host key
echo ""
echo "📋 Copy this host key to GitLab CI/CD Variables (DEPLOY_HOST_KEY):"
echo "=========================================================="
ssh-keyscan -H localhost 2>/dev/null || ssh-keyscan 127.0.0.1 2>/dev/null
echo "=========================================================="

# 5. Setup authorized_keys
echo ""
echo "🔐 Setting up authorized_keys..."
sudo -u ukhbox bash -c 'cat /home/ukhbox/.ssh/gitlab-ci.pub >> /home/ukhbox/.ssh/authorized_keys 2>/dev/null || true'
chmod 600 /home/ukhbox/.ssh/authorized_keys

# 6. Check Docker installation
echo ""
echo "🐳 Checking Docker installation..."
if command -v docker &> /dev/null; then
    echo "✅ Docker is installed"
    docker --version
    
    # Add ukhbox user to docker group
    if ! groups ukhbox | grep &> /dev/null docker; then
        echo "📝 Adding ukhbox to docker group..."
        usermod -aG docker ukhbox
        echo "⚠️  Please log out and log back in for group changes to take effect"
    fi
else
    echo "❌ Docker is not installed. Please install Docker first:"
    echo "   curl -fsSL https://get.docker.com -o get-docker.sh && sh get-docker.sh"
    exit 1
fi

# 7. Check Docker Compose installation
echo ""
echo "🐳 Checking Docker Compose installation..."
if command -v docker-compose &> /dev/null || docker compose version &> /dev/null; then
    echo "✅ Docker Compose is installed"
    docker compose version || docker-compose --version
else
    echo "❌ Docker Compose is not installed. Please install it first:"
    echo "   sudo curl -L 'https://github.com/docker/compose/releases/download/v2.x.x/docker-compose-\$(uname -s)-\$(uname -m)' -o /usr/local/bin/docker-compose"
    exit 1
fi

# 8. Create .env template
echo ""
echo "📝 Creating .env template..."
cat > /home/ukhbox/sunshine/.env.example << 'EOF'
# Database
DATABASE_URL=postgres://sun:sun@postgres:5432/sunshine
POSTGRES_USER=sun
POSTGRES_PASSWORD=sun
POSTGRES_DB=sunshine

# JWT
JWT_SECRET=your-secret-key-min-32-characters-long!!

# Server
PORT=3000

# MySQL (if needed)
MYSQL_ROOT_PASSWORD=sun
MYSQL_DATABASE=intranet
MYSQL_USER=sun
MYSQL_PASSWORD=sun
EOF

chown ukhbox:ukhbox /home/ukhbox/sunshine/.env.example

# 9. Display summary
echo ""
echo "=========================================================="
echo "✅ Setup Complete!"
echo "=========================================================="
echo ""
echo "📋 Next steps:"
echo "1. Copy the PRIVATE KEY above to GitLab Variables:"
echo "   - Project Settings → CI/CD → Variables"
echo "   - Variable name: DEPLOY_SSH_KEY"
echo ""
echo "2. Copy the HOST KEY above to GitLab Variables:"
echo "   - Variable name: DEPLOY_HOST_KEY"
echo ""
echo "3. Add other required variables:"
echo "   - DEPLOY_USER: ukhbox"
echo "   - DEPLOY_HOST: your-server-ip-or-hostname"
echo ""
echo "4. Create .env file:"
echo "   - Copy from /home/ukhbox/sunshine/.env.example"
echo "   - Update values as needed"
echo ""
echo "5. Verify SSH access (run from GitLab runner):"
echo "   ssh -i /path/to/private/key ukhbox@$HOSTNAME"
echo ""
echo "6. Push to your GitLab repository to trigger CI/CD pipeline"
echo ""
