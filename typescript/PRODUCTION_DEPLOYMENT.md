# 🚀 Production Deployment Guide - Onnaro

Complete guide for deploying Onnaro to production.

## Quick Start

```bash
# 1. Prepare server
ssh user@your-server.com
curl -fsSL https://get.docker.com | sh
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 2. Clone & setup
cd /opt && git clone https://github.com/yourname/onnaro.git
cd onnaro/typescript
cp docker-compose.production.yml docker-compose.yml
cp .env.production.example .env.production
# EDIT .env.production with real values!

# 3. Deploy
docker-compose pull
docker-compose up -d
docker-compose exec backend npm run typeorm migration:run

# 4. Verify
curl https://api.onnaro.de/health
```

## Prerequisites

### Required Services
- **PostgreSQL 14+** (managed or self-hosted)
- **Redis 6+** (for caching)
- **Docker & Docker Compose**
- **Domain + SSL/TLS certificate** (Let's Encrypt)

### Required Accounts
- [ ] Google reCAPTCHA v3
- [ ] Email (Gmail App Password or SendGrid)
- [ ] Container Registry (Docker Hub / AWS ECR)

## Pre-Deployment Checklist

- [ ] All tests passing
- [ ] `.env.production` created (NEVER commit!)
- [ ] Database credentials secure
- [ ] JWT_SECRET strong (32+ chars)
- [ ] SMTP credentials valid
- [ ] SSL certificate obtained
- [ ] Firewall rules configured
- [ ] Backups configured
- [ ] Monitoring setup

## Database Setup

```bash
# Connect to PostgreSQL
psql -h localhost -U postgres

# Create production user
CREATE USER onnaro_prod WITH PASSWORD 'STRONG_PASSWORD';
CREATE DATABASE onnaro_prod OWNER onnaro_prod;

# Grant permissions
GRANT CONNECT ON DATABASE onnaro_prod TO onnaro_prod;
GRANT USAGE ON SCHEMA public TO onnaro_prod;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO onnaro_prod;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO onnaro_prod;
```

## Deployment

```bash
# Build and start
docker-compose build
docker-compose up -d

# Run migrations
docker-compose exec backend npm run typeorm migration:run

# Verify health
curl https://api.onnaro.de/health

# View logs
docker-compose logs -f backend
```

## Monitoring

### Health Checks
```bash
curl https://api.onnaro.de/health
# { "status": "ok", "database": "connected", "redis": "connected" }
```

### Metrics to Monitor
- API response time (target: <200ms p95)
- Error rate (target: <0.1%)
- Cache hit rate (target: >80%)
- Database connections
- CPU/Memory usage

## Backups

```bash
# Daily automated backup
0 2 * * * pg_dump -U postgres onnaro_prod | gzip > /backups/db_$(date +\%Y\%m\%d).sql.gz

# Keep last 30 days
find /backups -name "db_*.sql.gz" -mtime +30 -delete
```

## Rollback

```bash
# If something goes wrong
docker-compose down
docker tag onnaro-api:previous onnaro-api:latest
docker-compose up -d
```

## Troubleshooting

```bash
# Check logs
docker-compose logs -f backend

# Database connection issues
docker-compose exec backend npm run typeorm query "SELECT 1"

# Redis connection
redis-cli -h redis -a $REDIS_PASSWORD ping

# Restart service
docker-compose restart backend
```

**See full guide**: Check console output for complete deployment documentation.
