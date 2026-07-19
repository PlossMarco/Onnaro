# 🚀 AppGlückspot TypeScript - Local Setup Guide

## Prerequisites

- **Node.js** 18+ 
- **PostgreSQL** 12+
- **npm** or **yarn**
- **Git**

---

## 1️⃣ Database Setup

### Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE appglueckspot;

# Create user (optional, for better security)
CREATE USER appglueckspot WITH PASSWORD 'your_password_here';
ALTER ROLE appglueckspot WITH CREATEDB;
GRANT ALL PRIVILEGES ON DATABASE appglueckspot TO appglueckspot;

# Exit
\q
```

---

## 2️⃣ Backend Setup

```bash
cd typescript/backend

# Copy environment file
cp .env.example .env

# Edit .env with your database credentials
nano .env
# OR
code .env
```

**Important .env Variables:**
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=appglueckspot
JWT_SECRET=your_random_secret_key
PAYPAL_SANDBOX=true
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

### Install & Run

```bash
# Install dependencies
npm install

# Run database migrations
npm run typeorm migration:run

# Start development server
npm run dev
```

**Backend runs on:** `http://localhost:3000`

---

## 3️⃣ Frontend Setup

```bash
cd typescript/frontend

# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend runs on:** `http://localhost:5173`

---

## 4️⃣ Mobile Setup (Optional)

```bash
cd typescript/mobile

# Copy environment file
cp .env.example .env

# Important: Update EXPO_PUBLIC_API_URL with your local IP!
# Find your IP:
#   Windows: ipconfig | find "IPv4"
#   Mac: ifconfig | grep inet
#   Linux: hostname -I

# Example: EXPO_PUBLIC_API_URL=http://192.168.1.100:3000/api

# Install dependencies
npm install

# Start Expo
npx expo start

# Press 'i' for iOS simulator or 'a' for Android emulator
```

---

## 5️⃣ API Keys Setup (Optional for Development)

### PayPal Sandbox
1. Go to [PayPal Developer](https://developer.paypal.com)
2. Create Sandbox App
3. Copy Client ID & Secret to `.env`
4. Set `PAYPAL_SANDBOX=true`

### Stripe
1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Get API Keys from Developers → API Keys
3. Copy to `.env` (Secret Key + Publishable Key)

**For OAuth testing:**
- Requires HTTPS redirect URIs in production
- In development: `http://localhost:3000/api/payments/oauth/[provider]/callback`

---

## 6️⃣ Testing API

### Health Check
```bash
curl http://localhost:3000/health
```

### Create Test User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPassword123!"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "nameOrEmail": "test@example.com",
    "password": "TestPassword123!"
  }'
```

---

## 🐛 Troubleshooting

### "Cannot connect to database"
- Check PostgreSQL is running: `psql -U postgres`
- Verify DB_HOST, DB_PORT, DB_USER, DB_PASSWORD in `.env`
- Try: `psql -U postgres -h localhost -d appglueckspot`

### "Port 3000 already in use"
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :3000   # Windows (then taskkill)
```

### "Migration failed"
```bash
# Check migration status
npm run typeorm migration:show

# Revert last migration
npm run typeorm migration:revert

# Run again
npm run typeorm migration:run
```

### Mobile can't reach backend
- Use your actual local IP, not `localhost`
- Check firewall allows port 3000
- Test: `curl http://192.168.1.X:3000/health`

---

## 📦 Scripts

### Backend
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Run built app
npm run typeorm      # TypeORM CLI
npm run test         # Run tests (if configured)
```

### Frontend
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview build locally
npm run lint         # Lint code
npm run test         # Run tests
```

### Mobile
```bash
npx expo start       # Start Expo
npx expo build       # Build for iOS/Android
npx expo publish     # Publish to Expo
```

---

## 🎉 Done!

You should now have:
- ✅ Backend running on `http://localhost:3000`
- ✅ Frontend running on `http://localhost:5173`
- ✅ Database with all migrations
- ✅ API ready for testing

**Next Steps:**
1. Create user account in UI
2. Test Friend System
3. Test Push Notifications
4. Test Payment Methods (Sandbox)

Happy coding! 🚀
