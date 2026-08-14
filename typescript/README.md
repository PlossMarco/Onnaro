# Onnaro v2 - TypeScript/Full-Stack

Modern, cloud-ready lottery gaming platform built with **NestJS** + **React** + **PostgreSQL**.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose (optional, for local PostgreSQL)
- npm or yarn

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env

# 3. Start database (Docker)
npm run docker:up

# 4. Run dev servers
npm run dev
```

The app runs at:
- 🌐 Frontend: http://localhost:5173
- 🔌 API: http://localhost:3000
- 💾 Database: localhost:5432

## 📁 Project Structure

```
typescript/
├── backend/                # NestJS REST API
│   ├── src/
│   │   ├── entities/      # TypeORM entities
│   │   ├── auth/          # Authentication
│   │   ├── rules/         # Business logic
│   │   ├── draws/         # Draw service
│   │   ├── audit/         # Audit logging
│   │   └── app.module.ts
│   └── package.json
│
├── frontend/              # React + Vite
│   ├── src/
│   │   ├── api/          # API client
│   │   ├── pages/        # Page components
│   │   ├── types/        # TypeScript types
│   │   └── App.tsx
│   └── package.json
│
├── package.json          # Root monorepo
├── docker-compose.yml
└── .env.example
```

## 🏗️ Architecture

### 3-Layer Design (Ported from .NET)

```
┌──────────────────────────────────┐
│  React UI (Web Frontend)         │
└──────────────┬───────────────────┘
               │
┌──────────────▼───────────────────┐
│  NestJS REST API (Backend)       │
│  - Auth Service                  │
│  - Draw Service                  │
│  - Audit Service                 │
│  - Business Rules                │
└──────────────┬───────────────────┘
               │
┌──────────────▼───────────────────┐
│  TypeORM + PostgreSQL            │
│  - Users, Pots, Draws            │
│  - Participations, AuditLogs     │
└──────────────────────────────────┘
```

## 🎯 Features Implemented

### Core Business Logic (Migrated from .NET)
- ✅ User registration & authentication (BCrypt)
- ✅ Email password reset (cryptographic tokens)
- ✅ Video reward cycle (1→2→4→8, repeats permanently, no daily cap)
- ✅ Daily login bonus (+1 ticket/day)
- ✅ 7-day streak bonus (+2 tickets, then reset)
- ✅ Weighted draw algorithm
- ✅ Audit logging (all events tracked)

### Backend Services
- `AuthService` - Login, register, password reset
- `DrawService` - Execute weighted lottery draws
- `AuditService` - Event logging & filtering
- Business Rules:
  - `PasswordRules` - OWASP validation
  - `DrawRules` - Weighted random selection
  - `TicketRules` - Video stacking & login bonuses

### Frontend Components
- LoginPage - Register & login
- HomePage - Pot cards with countdowns
- StakePage - Place bets
- AdminPage - Audit log viewer

## 📚 API Documentation

### Auth Endpoints

```
POST /api/auth/register
  { name, email, password } → { user, accessToken }

POST /api/auth/login
  { nameOrEmail, password } → { user, accessToken }

POST /api/auth/reset-code
  { email } → { code }

POST /api/auth/reset-password
  { email, code, newPassword } → {}
```

### Users Endpoints

```
GET /api/users/me
  → User

PATCH /api/users/me
  { updates } → User

POST /api/users/change-password
  { oldPassword, newPassword } → {}

POST /api/users/ticket
  → User (with +1 ticket added)
```

### Pots & Stakes

```
GET /api/pots
  → Pot[]

POST /api/participations
  { potId, stake } → Participation

GET /api/participations/me
  → Participation[]
```

### Draws & Audit

```
GET /api/draws?limit=5
  → Draw[]

GET /api/audit?eventType=LOGIN&userId=5&limit=100
  → AuditLog[]
```

## 🧪 Testing

```bash
# Backend integration tests
npm run test:backend

# Frontend component tests
npm run test:frontend

# Run all tests
npm run test
```

## 🐳 Docker

```bash
# Start services
npm run docker:up

# View logs
npm run docker:logs

# Stop services
npm run docker:down
```

## 🔒 Security

- ✅ BCrypt password hashing (10 rounds)
- ✅ JWT authentication (24h expiry)
- ✅ Cryptographically secure reset tokens
- ✅ SQL injection prevention (TypeORM)
- ✅ Rate limiting (ready to add)
- ✅ CORS configured

## 📊 Database Schema

### Users Table
- `id` (PK)
- `name`, `email` (unique)
- `password` (BCrypt hash)
- `tickets` (decimal)
- `consecutiveLoginDays` (for 7-day streak)
- `videoStreakCount` (videos watched today, resets at midnight)
- `resetCode`, `resetCodeExpiry` (password reset)

### Pots Table
- `id` (PK)
- `name` (Daily/Weekly/Monthly/Yearly)
- `prize` (decimal)
- `payout` (timestamp for draw)
- `runtime` (enum: TAG/WOCHE/MONAT/JAHR)

### Draws Table
- `id` (PK)
- `potId`, `userId` (winner)
- `payout` (amount)
- `drawing` (timestamp)

### Participations Table
- `userId`, `potId` (composite PK)
- `stake` (tickets wagered)

### AuditLogs Table
- `id` (PK)
- `eventType` (LOGIN, REGISTER, STAKE, DRAW, etc.)
- `userId` (nullable)
- `details` (JSON/text)
- `timestamp`

## 🚀 Deployment

### Prerequisites
- PostgreSQL database (cloud or self-hosted)
- Node.js environment

### Environment Variables
```
DB_HOST=your-db-host
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your-password
DB_NAME=onnaro
JWT_SECRET=your-production-secret
NODE_ENV=production
```

### Build & Deploy
```bash
# Backend
cd backend && npm run build

# Frontend
cd frontend && npm run build

# Use `dist/` folders for deployment
```

## 📝 Migration Notes

This TypeScript version is a **faithful port** of the .NET application:

### What's the same:
- ✅ All business logic rules (password validation, draw algorithm, ticket stacking)
- ✅ Database schema (same entities, relationships)
- ✅ Audit logging (same event types)
- ✅ Security practices (BCrypt, JWT)

### What's better:
- 🚀 Horizontal scalability (stateless backend)
- 📦 Single language (TypeScript everywhere)
- 🐳 Docker-ready (easy deployment)
- ☁️ Cloud-native (microservices-ready)
- 📱 API-first (mobile/desktop ready)

### What's different:
- NestJS instead of .NET framework
- React instead of WPF desktop
- PostgreSQL instead of SQLite
- REST API instead of direct EF Core

## 🛠️ Development Tools

### Recommended IDE Extensions
- VS Code REST Client (test API)
- Thunder Client (Postman alternative)
- PostgreSQL extension

### Useful Commands
```bash
# Lint code
npm run lint

# Format code
npm run format

# Generate migration
npm run migration:generate --name=AddFeature

# Apply migrations
npm run migration:run
```

## 📖 Related Docs

- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)
- [API Documentation](./docs/API.md)
- [Architecture Guide](./docs/ARCHITECTURE.md)

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Make changes & commit: `git commit -m 'Add amazing feature'`
3. Push: `git push origin feature/amazing-feature`
4. Open pull request

## 📄 License

Private Project — Marco Ploss

---

**Status**: Ready for Development ✅  
**Version**: 2.0.0  
**Language**: TypeScript  
**Framework**: NestJS + React
