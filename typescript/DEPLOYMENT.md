# 🚀 Deployment Guide - Onnaro v2

## The intended way: one server, docker compose, Caddy

`docker-compose.prod.yml` is the deployment this project is built for. Everything below that section is older material about Heroku, Elastic Beanstalk and similar; treat it as reference, not as instructions.

**On the server** (a €4–5/month VPS is enough — the stack is small):

```bash
# 1. Docker
curl -fsSL https://get.docker.com | sh

# 2. Code
git clone <repo> /opt/onnaro && cd /opt/onnaro/typescript

# 3. Configuration
cp .env.production.example .env && nano .env      # DOMAIN, ACME_EMAIL, passwords
openssl rand -base64 48                           # for JWT_SECRET

# 4. Start
docker compose -f docker-compose.prod.yml up -d --build
```

**Before the first start**, the DNS records must already point at the server:

```
A    onnaro.de       → server IP
A    api.onnaro.de   → server IP
A    www.onnaro.de   → server IP
```

Caddy requests the certificates on startup, and Let's Encrypt verifies them over port 80. Without working DNS the request fails and it retries with a backoff — the site then answers on HTTP only.

**What runs:**

| Container | Reachable from |
| --- | --- |
| `onnaro-proxy` (Caddy) | the internet, ports 80/443 |
| `onnaro-api` | the proxy only |
| `onnaro-web` | the proxy only |
| `onnaro-db`, `onnaro-cache` | the other containers only |

The database is deliberately not published. To reach it, go through the host:

```bash
docker exec -it onnaro-db psql -U onnaro -d onnaro
```

**Checks after a deploy:**

```bash
curl https://api.onnaro.de/health          # {"status":"ok","database":"ok",…}
docker compose -f docker-compose.prod.yml ps  # all containers healthy
docker logs onnaro-proxy | grep -i certificate  # TLS obtained
docker logs onnaro-api | grep DrawScheduler     # draws are being settled
```

**Backup** — the whole state is one volume:

```bash
docker exec onnaro-db pg_dump -U onnaro onnaro | gzip > onnaro-$(date +%F).sql.gz
```

Losing `caddy_data` costs nothing but a fresh certificate request; losing `postgres_data` costs everything.

---

## 🎯 Older Deployment Options (reference)

### Option 1: Heroku (Easiest)

**Prerequisites:**
- Heroku CLI installed
- Heroku account

**Steps:**

```bash
# Login to Heroku
heroku login

# Create app
heroku create onnaro

# Add PostgreSQL
heroku addons:create heroku-postgresql:standard-0

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=$(openssl rand -base64 32)
heroku config:set FRONTEND_URL=https://onnaro.herokuapp.com

# Deploy
git push heroku main

# Run migrations
heroku run npm run migration:run

# View logs
heroku logs --tail
```

**Cost:** $50-500/month depending on usage

---

### Option 2: AWS Elastic Beanstalk

**Prerequisites:**
- AWS account
- AWS CLI installed
- EB CLI installed

**Steps:**

```bash
# Initialize EB
eb init -p "Node.js 18 running on 64bit Amazon Linux 2" onnaro

# Create environment
eb create onnaro-prod

# Set environment variables
eb setenv NODE_ENV=production
eb setenv JWT_SECRET=$(openssl rand -base64 32)
eb setenv DB_HOST=<RDS-ENDPOINT>

# Deploy
eb deploy

# Monitor
eb open
```

**Cost:** $10-100/month

---

### Option 3: DigitalOcean App Platform

**Prerequisites:**
- DigitalOcean account
- Project created

**Steps:**

1. Connect GitHub repository
2. Create new App
3. Select `Node.js` as service
4. Configure environment:
   ```
   NODE_ENV=production
   JWT_SECRET=<generated-secret>
   DB_HOST=<managed-db-host>
   ```
5. Add managed PostgreSQL database
6. Deploy

**Cost:** $12-100/month

---

### Option 4: Docker + VPS (Full Control)

**Prerequisites:**
- VPS (Linode, Digital Ocean, Vultr, etc.)
- Docker installed
- Domain name

**Steps:**

```bash
# 1. Build images
npm run docker:build

# 2. Push to registry (Docker Hub, etc.)
docker tag typescript_backend dockerhub/onnaro-backend:latest
docker push dockerhub/onnaro-backend:latest

# 3. On VPS, pull and run with docker-compose
docker-compose -f docker-compose.prod.yml up -d

# 4. Setup nginx reverse proxy
# See nginx.conf below
```

**Cost:** $5-50/month

---

## 🗄️ Database Setup

### Managed Database Options

#### AWS RDS
```bash
aws rds create-db-instance \
  --db-instance-identifier onnaro-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username postgres \
  --master-user-password <strong-password>
```

#### DigitalOcean Managed Database
```bash
doctl databases create onnaro-db \
  --engine pg \
  --region nyc1 \
  --version 14
```

#### Azure Database for PostgreSQL
Similar setup through Azure CLI or Portal

---

## 🔒 Environment Variables (Production)

Create `.env.production`:

```env
# Node
NODE_ENV=production
PORT=3000

# Database (use managed service)
DB_HOST=your-db-host.rds.amazonaws.com
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=<very-strong-password>
DB_NAME=onnaro

# JWT
JWT_SECRET=<base64-encoded-32-bytes>
JWT_EXPIRY=24h

# Frontend
FRONTEND_URL=https://yourdomain.com
VITE_API_URL=https://api.yourdomain.com

# Notifications (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=app-specific-password

# Analytics (optional)
MIXPANEL_TOKEN=your-token
SENTRY_DSN=your-sentry-dsn

# Security
CORS_ORIGIN=https://yourdomain.com
LOG_LEVEL=info
```

---

## 📦 Production Docker Compose

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

  backend:
    image: typescript_backend:latest
    environment:
      NODE_ENV: production
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: ${DB_NAME}
      JWT_SECRET: ${JWT_SECRET}
    ports:
      - "3000:3000"
    depends_on:
      - postgres
    restart: always
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 10s
      timeout: 5s
      retries: 5

  frontend:
    image: typescript_frontend:latest
    environment:
      VITE_API_URL: ${VITE_API_URL}
    ports:
      - "5173:5173"
    depends_on:
      - backend
    restart: always

volumes:
  postgres_data:
```

---

## 🔐 SSL/TLS Setup

### Let's Encrypt with Nginx

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --standalone -d yourdomain.com -d api.yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

---

## 📊 Monitoring & Logging

### Sentry Setup (Error Tracking)

```bash
npm install @sentry/node @sentry/tracing
```

Add to `app.module.ts`:

```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});
```

### CloudWatch Logs (AWS)

Configure in `.ebextensions/logging.config`:

```yaml
files:
  "/opt/elasticbeanstalk/tasks/bundlelogs.d/app.conf":
    mode: "000755"
    owner: root
    group: root
    content: |
      /var/log/nodejs/nodejs.log
```

### DataDog (APM & Monitoring)

```bash
npm install dd-trace
```

---

## 🚦 Health Checks

Add health check endpoint:

```typescript
// app.module.ts
@Get('health')
health() {
  return { status: 'ok', timestamp: new Date() };
}
```

Configure in deployment:

```yaml
# Heroku
web: npm run start:backend

# AWS EB
healthCheckPath: /health

# K8s
livenessProbe:
  httpGet:
    path: /health
    port: 3000
  initialDelaySeconds: 30
  periodSeconds: 10
```

---

## 📈 Scaling Strategy

### Horizontal Scaling

1. **Stateless Backend**: No sessions, all state in database
2. **Load Balancer**: AWS ALB, DigitalOcean LB, or Nginx
3. **Auto-Scaling**: Scale based on CPU/Memory

```yaml
# Auto-scaling rules
cpu_target: 70%
memory_target: 80%
min_instances: 2
max_instances: 10
```

### Database Scaling

- **Read Replicas**: For read-heavy workloads
- **Connection Pooling**: PgBouncer for PostgreSQL
- **Caching**: Redis for session/frequently accessed data

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Heroku

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: onnaro
          heroku_email: ${{secrets.HEROKU_EMAIL}}

      - name: Run migrations
        run: heroku run npm run migration:run
```

---

## 🧪 Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database backups enabled
- [ ] SSL/TLS certificate installed
- [ ] Error tracking (Sentry) configured
- [ ] Monitoring (DataDog/CloudWatch) enabled
- [ ] Backups scheduled daily
- [ ] Secrets encrypted/secured
- [ ] Rate limiting configured
- [ ] CORS properly configured

---

## 📝 Post-Deployment

1. **Verify Application**
   ```bash
   curl https://api.yourdomain.com/health
   ```

2. **Run Smoke Tests**
   ```bash
   npm run test:e2e
   ```

3. **Monitor Logs**
   ```bash
   heroku logs --tail
   # or
   eb logs
   ```

4. **Database Backup**
   ```bash
   # AWS RDS
   aws rds create-db-snapshot --db-instance-identifier onnaro-db
   ```

---

## 🆘 Troubleshooting

### Database Connection Issues
```bash
# Check connection string
psql postgresql://user:password@host:5432/dbname

# Verify security groups (AWS)
aws ec2 describe-security-groups
```

### Out of Memory
```bash
# Increase Node heap size
NODE_OPTIONS=--max-old-space-size=1024 npm start
```

### Slow Queries
```sql
-- Enable query logging
ALTER DATABASE onnaro SET log_min_duration_statement = 1000;

-- View logs
SELECT query, mean_exec_time FROM pg_stat_statements ORDER BY mean_exec_time DESC;
```

---

## 📞 Support

For deployment issues:
1. Check logs: `heroku logs --tail` or `eb logs`
2. Check health: `curl https://api.yourdomain.com/health`
3. Check database: `heroku pg:psql` or cloud provider console
4. Review environment variables: `heroku config`

---

**Happy Deploying! 🚀**
