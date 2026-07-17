# 🚀 Quick Start Guide - AppGlückspot v2

**Get the app running in 5 minutes!**

## ⚡ Super Quick (Docker)

```bash
cd typescript

# 1. Setup environment
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Start everything (PostgreSQL, Backend, Frontend)
npm run docker:up

# 4. Run dev servers
npm run dev
```

**Done!** Open http://localhost:5173

---

## 🔧 Step-by-Step Setup

### 1️⃣ Prerequisites

```bash
# Check Node.js version (need 18+)
node --version

# Check Docker
docker --version
docker-compose --version
```

### 2️⃣ Clone & Setup

```bash
cd typescript

# Copy environment template
cp .env.example .env

# Install root dependencies
npm install
```

### 3️⃣ Start Services

```bash
# Terminal 1: Start PostgreSQL, Backend, Frontend
npm run docker:up

# Wait 10 seconds for DB to be ready

# Terminal 2: Start dev servers
npm run dev

# Frontend will open at http://localhost:5173
```

### 4️⃣ Create Test User

```bash
# Open http://localhost:5173
# Click "Register"
# Create test account:
#   Name: testuser
#   Email: test@example.com
#   Password: TestPass123!
```

### 5️⃣ Start Using!

✅ Login → ✅ See dashboard with 4 pots → ✅ Place stakes → ✅ View history

---

## 📋 Available Commands

```bash
# Development
npm run dev              # Start frontend + backend together
npm run dev:backend      # Backend only (:3000)
npm run dev:frontend     # Frontend only (:5173)

# Building
npm run build            # Build both backend + frontend
npm run build:backend    # Build backend only
npm run build:frontend   # Build frontend only

# Testing
npm run test             # Run all tests
npm run test:backend     # Backend tests only
npm run test:frontend    # Frontend tests only

# Docker
npm run docker:up        # Start services
npm run docker:down      # Stop services
npm run docker:logs      # View logs

# Database (inside backend)
cd backend
npm run migration:run    # Apply migrations
npm run migration:create # Create new migration
```

---

## 🌐 URLs & Credentials

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:5173 | (Register in UI) |
| Backend API | http://localhost:3000 | JWT token from login |
| Database | localhost:5432 | postgres:postgres |
| API Docs | http://localhost:3000/api/docs | None needed |

---

## ✅ What Works

- ✅ **Registration** - Create account with email & password
- ✅ **Login** - Secure JWT authentication
- ✅ **Dashboard** - See 4 lottery pots with live countdowns
- ✅ **Betting** - Place stakes on pots (1-5 tickets)
- ✅ **Tickets** - Earn from login bonuses & video ads
- ✅ **History** - View past draws & winners
- ✅ **Profile** - Manage account & change password
- ✅ **Admin** - View audit logs

---

## 🆘 Troubleshooting

### Port Already In Use

```bash
# Kill process on port 3000 (backend)
lsof -ti:3000 | xargs kill -9

# Or change port in .env
PORT=3001
```

### Database Connection Error

```bash
# Check if PostgreSQL is running
docker-compose ps

# Restart services
npm run docker:down
npm run docker:up
```

### Dependencies Not Installed

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Frontend Not Loading

```bash
# Clear cache
rm -rf frontend/node_modules frontend/.vite
cd frontend && npm install
```

---

## 📂 Project Structure

```
typescript/
├── backend/              # NestJS API
│   ├── src/
│   │   ├── entities/    # Database entities
│   │   ├── auth/        # Auth service & controller
│   │   ├── pots/        # Pots service & controller
│   │   └── ...
│   └── package.json
│
├── frontend/             # React Web UI
│   ├── src/
│   │   ├── pages/       # Full pages (Login, Home, etc.)
│   │   ├── components/  # Reusable components
│   │   ├── api/         # API client
│   │   └── store/       # State management
│   └── package.json
│
├── docker-compose.yml    # Services (PostgreSQL, API, Web)
├── .env.example          # Environment template
└── package.json          # Root monorepo
```

---

## 🔐 Default Environment

```
DATABASE: appglueckspot
USER: postgres
PASSWORD: postgres
```

**⚠️ Change in production!**

---

## 📱 Features to Try

### 1. Register & Login
- Create account
- Login
- See login bonus (+1 ticket)

### 2. Place Stakes
- Go to "Stake" page
- Select a pot
- Choose 1-5 tickets
- Place stake
- See your stake in "Your Active Stakes"

### 3. View History
- Go to "Winners" page
- See all past draws
- See who won what

### 4. Watch Ads (Demo)
- Go to "Home" page
- Click "Watch Ad & Earn Tickets"
- Get tickets (1→2→4→8→16 exponential)

### 5. Admin Dashboard
- Go to "Admin" page
- See audit logs
- Filter by event type
- Monitor user activity

---

## 🚀 Next Steps

### To Deploy
See `DEPLOYMENT.md` for:
- Heroku (easiest)
- AWS Elastic Beanstalk
- DigitalOcean
- Docker + VPS

### To Extend
- Add real ad network integration
- Add email notifications (Nodemailer/SendGrid)
- Add real analytics (Mixpanel/DataDog)
- Add WebSocket for real-time draws

---

## 💡 Tips

1. **Slow first load?** - First `npm install` downloads 500+ MB packages
2. **Docker won't start?** - Ensure Docker daemon is running
3. **Want to reset DB?** - `npm run docker:down && npm run docker:up`
4. **See API errors?** - Check `npm run docker:logs`

---

## 🎯 You're ready!

```
✅ App is running
✅ Database is configured
✅ API is working
✅ Frontend is loaded
✅ Ready to use & deploy!
```

**Happy gaming! 🎰**
