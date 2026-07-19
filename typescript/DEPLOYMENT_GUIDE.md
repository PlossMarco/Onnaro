# 🚀 AppGlückspot TypeScript - Deployment Guide

Complete step-by-step guide to deploy the full-stack TypeScript application to production.

---

## 📋 Pre-Deployment Checklist

- [ ] All TypeScript files committed
- [ ] Backend tests passing (`npm run test:backend`)
- [ ] Frontend builds without errors (`npm run build:frontend`)
- [ ] Environment variables documented
- [ ] Docker images can build successfully
- [ ] Database migrations tested locally
- [ ] SSL/TLS certificates ready (for HTTPS)

---

## 🎯 PHASE 1: Local Testing (Before Deployment)

### 1.1 Start Local Development Environment

```bash
cd typescript
npm install                    # Install all dependencies
npm run docker:up             # Start PostgreSQL (localhost:5432)
npm run dev                   # Start backend (3000) + frontend (5173)
```

### 1.2 Test Core Flows

**Auth Flow:**
- Open http://localhost:5173
- Register new user → Check user created in DB
- Login → Check JWT token in localStorage
- Logout → Check redirects to /login

**Lottery Flow:**
- Login
- Navigate to "Stake" page
- Select a pot (Daily/Weekly/Monthly/Yearly)
- Purchase 1-5 tickets
- Verify tickets deducted from balance
- Check "History" page for past draws

**Admin Dashboard:**
- Login as admin (seed data or create admin user)
- Navigate to `/admin`
- Verify audit logs showing LOGIN, REGISTER, STAKE events
- Check filtering works

### 1.3 Run Test Suite

```bash
# Backend unit + integration tests
npm run test:backend

# Frontend tests
npm run test:frontend

# All tests
npm run test
```

**Expected Output:**
- ✅ All tests pass
- ✅ No TypeScript errors
- ✅ No linting warnings

---

## 🔧 PHASE 2: Production Environment Setup

### 2.1 Environment Variables

Create `.env.production` in both backend and frontend directories.

**Backend (.env.production):**
```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/appglueckspot
DB_HOST=postgres.your-domain.com
DB_PORT=5432
DB_USERNAME=appglueckspot_prod
DB_PASSWORD=<GENERATE_STRONG_PASSWORD>
DB_NAME=appglueckspot_prod

# JWT
JWT_SECRET=<GENERATE_RANDOM_32_CHARS>
JWT_EXPIRY=24h

# Server
PORT=3000
NODE_ENV=production
LOG_LEVEL=info

# CORS
FRONTEND_URL=https://your-domain.com
ALLOWED_ORIGINS=https://your-domain.com,https://www.your-domain.com

# Optional: Payment Integration (if using PayPal/Stripe)
PAYPAL_CLIENT_ID=<YOUR_PAYPAL_ID>
PAYPAL_SECRET=<YOUR_PAYPAL_SECRET>
STRIPE_SECRET_KEY=<YOUR_STRIPE_KEY>
```

**Frontend (.env.production):**
```env
VITE_API_URL=https://api.your-domain.com
VITE_APP_NAME=AppGlückspot
NODE_ENV=production
```

### 2.2 Database Setup

#### Option A: PostgreSQL on Cloud (Recommended)

**Using DigitalOcean Managed PostgreSQL:**
1. Create managed PostgreSQL cluster
2. Get connection string: `postgresql://user:pass@host:5432/appglueckspot`
3. Add to `.env.production`

**Using AWS RDS:**
1. Create RDS PostgreSQL instance
2. Enable public access (restrict by security group)
3. Get endpoint: `mydb.xxxxx.us-east-1.rds.amazonaws.com`
4. Connection string: `postgresql://user:pass@endpoint:5432/appglueckspot`

**Using Heroku Postgres:**
1. `heroku addons:create heroku-postgresql:standard-0`
2. Connection string auto-added to `DATABASE_URL`

#### Option B: Self-Hosted PostgreSQL

```bash
# SSH into your server
ssh user@your-server.com

# Install PostgreSQL
sudo apt update && sudo apt install postgresql postgresql-contrib -y

# Create database and user
sudo -u postgres psql
CREATE DATABASE appglueckspot_prod;
CREATE USER appglueckspot_prod WITH PASSWORD '<STRONG_PASSWORD>';
GRANT ALL PRIVILEGES ON DATABASE appglueckspot_prod TO appglueckspot_prod;
\q
```

### 2.3 Run Database Migrations

```bash
# Before deployment, test migrations locally
npm run migration:run

# On production server:
npm run migration:run -- --env production

# Verify tables created
psql -h $DB_HOST -U $DB_USERNAME -d $DB_NAME -c "\dt"
```

**Expected Output:**
```
        List of relations
 Schema | Name | Type  | Owner
--------+------+-------+-------
 public | user | table | appglueckspot_prod
 public | pot  | table | appglueckspot_prod
 public | draw | table | appglueckspot_prod
 public | participation | table | appglueckspot_prod
 public | audit_log | table | appglueckspot_prod
(5 rows)
```

---

## 🐳 PHASE 3: Docker & Container Setup

### 3.1 Build Production Docker Images

```bash
# Backend Dockerfile (already exists: typescript/backend/Dockerfile)
docker build -t appglueckspot-backend:latest typescript/backend

# Frontend Dockerfile (already exists: typescript/frontend/Dockerfile)
docker build -t appglueckspot-frontend:latest typescript/frontend

# Tag for registry (Docker Hub, ECR, etc.)
docker tag appglueckspot-backend:latest your-registry/appglueckspot-backend:latest
docker push your-registry/appglueckspot-backend:latest
```

### 3.2 Docker Compose for Production

Create `typescript/docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: appglueckspot-postgres
    environment:
      POSTGRES_USER: ${DB_USERNAME}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: always
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USERNAME}"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    image: your-registry/appglueckspot-backend:latest
    container_name: appglueckspot-api
    environment:
      DATABASE_URL: postgresql://${DB_USERNAME}:${DB_PASSWORD}@postgres:5432/${DB_NAME}
      JWT_SECRET: ${JWT_SECRET}
      PORT: 3000
      NODE_ENV: production
    ports:
      - "3000:3000"
    depends_on:
      postgres:
        condition: service_healthy
    restart: always

  frontend:
    image: your-registry/appglueckspot-frontend:latest
    container_name: appglueckspot-web
    environment:
      VITE_API_URL: https://api.your-domain.com
    ports:
      - "5173:5173"
    depends_on:
      - backend
    restart: always

volumes:
  postgres_data:
```

### 3.3 Start Production Stack

```bash
# Load environment variables
export $(cat .env.production | xargs)

# Start all services
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
```

---

## ☁️ PHASE 4: Deployment Options

### Option A: Heroku Deployment (Simplest)

**Prerequisites:**
- Heroku CLI installed
- GitHub account linked to Heroku

**Steps:**

```bash
# 1. Login to Heroku
heroku login

# 2. Create app
heroku create appglueckspot-prod

# 3. Add PostgreSQL addon
heroku addons:create heroku-postgresql:standard-0 --app appglueckspot-prod

# 4. Set environment variables
heroku config:set JWT_SECRET=<GENERATED> --app appglueckspot-prod
heroku config:set NODE_ENV=production --app appglueckspot-prod

# 5. Deploy from git
git push heroku main

# 6. Run migrations
heroku run "npm run migration:run" --app appglueckspot-prod

# 7. Check logs
heroku logs --tail --app appglueckspot-prod
```

**Frontend on Vercel/Netlify:**
```bash
# Push to GitHub, connect Vercel
# Set build command: npm run build:frontend
# Set output directory: typescript/frontend/dist
```

---

### Option B: DigitalOcean App Platform

**Steps:**

1. **Create Droplet (if not using App Platform):**
   - Ubuntu 22.04 LTS
   - 2GB RAM, 50GB SSD (minimum)
   - Enable backups

2. **Push Docker images:**
   ```bash
   docker login -u <username> docker.io
   docker tag appglueckspot-backend your-username/appglueckspot-backend:latest
   docker push your-username/appglueckspot-backend:latest
   ```

3. **Deploy with docker-compose.prod.yml:**
   ```bash
   scp docker-compose.prod.yml .env.production root@your-droplet:/app/
   ssh root@your-droplet
   cd /app && docker-compose -f docker-compose.prod.yml up -d
   ```

4. **Setup reverse proxy (nginx):**
   ```bash
   sudo apt install nginx
   sudo nano /etc/nginx/sites-available/appglueckspot
   ```

   ```nginx
   upstream backend {
       server localhost:3000;
   }

   upstream frontend {
       server localhost:5173;
   }

   server {
       listen 80;
       server_name your-domain.com;
       return 301 https://$server_name$request_uri;
   }

   server {
       listen 443 ssl http2;
       server_name your-domain.com;

       ssl_certificate /etc/ssl/certs/your-cert.crt;
       ssl_certificate_key /etc/ssl/private/your-key.key;

       # Frontend
       location / {
           proxy_pass http://frontend;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }

       # API
       location /api/ {
           proxy_pass http://backend/;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

   ```bash
   sudo systemctl reload nginx
   ```

5. **Setup SSL with Let's Encrypt:**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot certonly --nginx -d your-domain.com
   ```

---

### Option C: AWS (ECS + RDS)

**Steps:**

1. **Create RDS PostgreSQL instance:**
   - Engine: PostgreSQL 15
   - Instance: db.t3.micro
   - Storage: 20GB
   - Multi-AZ: Yes (for HA)

2. **Create ECR repositories:**
   ```bash
   aws ecr create-repository --repository-name appglueckspot-backend --region us-east-1
   aws ecr create-repository --repository-name appglueckspot-frontend --region us-east-1
   ```

3. **Push Docker images:**
   ```bash
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
   docker tag appglueckspot-backend <account-id>.dkr.ecr.us-east-1.amazonaws.com/appglueckspot-backend:latest
   docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/appglueckspot-backend:latest
   ```

4. **Create ECS cluster + task definitions** (see AWS ECS documentation)

5. **Setup ALB (Application Load Balancer)** for routing

---

## 📊 PHASE 5: Post-Deployment Verification

### 5.1 Health Checks

```bash
# Backend health
curl https://api.your-domain.com/health

# Expected response:
# {"status":"ok","version":"1.0.0"}

# Frontend access
curl https://your-domain.com

# Should return HTML
```

### 5.2 Test Core Flows in Production

1. **Open https://your-domain.com in browser**
2. **Register new account** → Check user in DB
3. **Login** → Verify session
4. **Place stake** → Verify balance decremented
5. **Check admin** → Verify audit logs populated

### 5.3 Monitor Logs

```bash
# Heroku
heroku logs --tail --app appglueckspot-prod

# Docker
docker-compose -f docker-compose.prod.yml logs -f backend

# AWS CloudWatch
aws logs tail /ecs/appglueckspot-backend --follow
```

---

## 🔐 PHASE 6: Security Hardening

### 6.1 Environment Variables Security

- ✅ Never commit `.env.production`
- ✅ Store secrets in CI/CD pipeline variables
- ✅ Rotate JWT_SECRET every 90 days
- ✅ Use strong DB passwords (32+ characters)

### 6.2 Database Security

```sql
-- Restrict public access
ALTER ROLE appglueckspot_prod WITH PASSWORD '<NEW_STRONG_PASSWORD>';

-- Enable SSL
-- Ensure SSL=required in connection string
```

### 6.3 API Security

```javascript
// Backend (already configured in app.module.ts)
// ✅ CORS restricted to FRONTEND_URL
// ✅ Rate limiting enabled
// ✅ JWT validation on all protected routes
// ✅ Input validation with class-validator
```

### 6.4 HTTPS/SSL

- ✅ Use Let's Encrypt or your domain registrar's SSL
- ✅ Enable HSTS headers
- ✅ Redirect HTTP → HTTPS

---

## 📈 PHASE 7: Monitoring & Maintenance

### 7.1 Uptime Monitoring

Use one of:
- **UptimeRobot** (free): Monitor https://api.your-domain.com/health
- **Datadog**: Full monitoring + alerting
- **New Relic**: APM + errors
- **Sentry**: Error tracking

### 7.2 Database Backups

```bash
# Manual backup
pg_dump postgresql://user:pass@host/dbname > backup_$(date +%Y%m%d).sql

# Automated backups (DigitalOcean/AWS/Heroku handle automatically)

# Restore
psql postgresql://user:pass@host/dbname < backup_20260719.sql
```

### 7.3 Logs & Debugging

```bash
# View all logs in one place
# Docker Compose
docker-compose -f docker-compose.prod.yml logs -f

# AWS CloudWatch Logs Insights
fields @timestamp, @message, level
| filter level = "ERROR"
| stats count() by level

# Heroku
heroku logs --tail
```

### 7.4 Performance Optimization

- [ ] Enable Redis caching (if needed)
- [ ] Enable database query indexing
- [ ] Setup CDN for frontend assets (Cloudflare, etc.)
- [ ] Monitor API response times
- [ ] Track user session metrics

---

## 🚨 Troubleshooting

### Database Connection Fails

```bash
# Check connection string
echo $DATABASE_URL

# Test connection locally
psql $DATABASE_URL -c "SELECT 1"

# Check firewall rules (especially on DigitalOcean/AWS)
# Ensure your server's IP is whitelisted
```

### Backend doesn't start

```bash
# Check logs
docker logs appglueckspot-api

# Common issues:
# 1. Database not ready → Add health checks
# 2. JWT_SECRET missing → Set environment variable
# 3. Port already in use → Change PORT env var
```

### Frontend shows 404

```bash
# Check nginx/reverse proxy configuration
# Ensure /api requests proxy to backend
# Frontend should serve from root (/)
```

### Migrations fail

```bash
# Rollback last migration
npm run migration:revert

# Check migration status
npm run migration:show

# Fix migration file, then re-run
npm run migration:run
```

---

## ✅ Final Deployment Checklist

- [ ] Database migrated successfully
- [ ] Backend API responding on /health
- [ ] Frontend loads without 404s
- [ ] Login/Register works end-to-end
- [ ] Stake placement tested
- [ ] Admin dashboard accessible
- [ ] SSL/HTTPS enabled
- [ ] Backups configured
- [ ] Monitoring alerts set up
- [ ] Team notified of deployment

---

## 📞 Support

For issues during deployment, check:
1. Docker logs: `docker-compose logs -f`
2. Database connection: `psql $DATABASE_URL`
3. Environment variables: `echo $VARIABLE_NAME`
4. API health: `curl https://api.your-domain.com/health`

**Questions?** Review Phase 1-5 step-by-step.

---

**Last Updated:** 2026-07-19  
**Deployment Ready:** ✅ YES
