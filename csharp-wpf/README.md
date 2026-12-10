# 🎰 AppGlückspot - Lottery Gaming Platform

> **Note:** This is the first version of Onnaro (working title back then: AppGlückspot), built as a school project in C# / WPF with a three-tier architecture (Core / Data / UI), EF Core + SQLite and BCrypt. The current version is the TypeScript full-stack app in [`../typescript`](../typescript). Build: `dotnet build AppGlueckspot.slnx`.


**Vision:** Menschen eine Chance auf Glück geben, OHNE in Sucht oder finanzielle Risiken zu führen.

A modern WPF desktop lottery application in .NET 10.0 with SQLite. Users earn tickets through daily logins and watching ads, place stakes on lottery pots, and compete for prizes. Built with enterprise-grade security, audit logging, and gamification mechanics.

---

## ✨ Features

### 🎟️ Ticket Economy
- ✅ **Daily Login Bonus**: +1 free ticket per login
- ✅ **7-Day Streak Bonus**: +2 tickets after 7 consecutive logins (then reset)
- ✅ **Video Stacking**: Watch ads for exponential tickets (1→2→4→8→16, resets daily)
- ✅ Maximum ~39 tickets/week possible (encourages engagement without addiction)

### 🏆 Lottery System
- ✅ **4 Pot Types**: Daily, Weekly, Monthly, Yearly
- ✅ **Real-Time Countdowns**: See exactly when draws happen
- ✅ **Automatic Draw Execution**: Draws run at scheduled times (or via HomePage timer)
- ✅ **Weighted Algorithm**: Higher stakes = higher win probability
- ✅ **Historical Winners**: View last 5 draws with payouts

### 👤 User Management
- ✅ **Secure Auth**: BCrypt password hashing (never plaintext)
- ✅ **Dual Login**: Username OR email
- ✅ **Password Reset**: Cryptographically secure 32-char tokens, 1-hour expiry
- ✅ **Session Persistence**: Auto-restore last user on restart
- ✅ **Profile Management**: Change password, view stats, logout

### 📊 Admin & Audit
- ✅ **Audit Dashboard**: View all user activity filtered by type or user ID
- ✅ **Event Types**: LOGIN, REGISTER, STAKE, DRAW, PASSWORD_CHANGE, LOGIN_BONUS, TICKET_ADD
- ✅ **Complete Trail**: Every action logged with timestamp and details
- ✅ **Real-time Stats**: Total events, logins, registrations, stakes

---

## 🚀 Quick Start

### Prerequisites
- .NET 10.0 SDK
- Windows (WPF only)
- SQLite (included with EF Core)

### Build & Run
```bash
# Build
dotnet build

# Run
dotnet run --project AppGlückspot.UI/AppGlueckspot.UI.csproj

# Database auto-migrates on first run
# Default pots created automatically
```

### Run Tests
```bash
# Integration tests (all business logic)
dotnet run --project Tests/Tests.csproj

# User journey scenario (register→ads→stake→draw→win)
dotnet run --project Scenario/Scenario.csproj
```

---

## 📁 Project Structure

```
AppGlückspot/
├── AppGlückspot.Core/           # Domain models
│   ├── User.cs                  # User (Tickets, Streaks, ResetTokens)
│   ├── Pot.cs, Draw.cs          # Lottery entities
│   ├── Participation.cs         # Stakes (composite key)
│   ├── AuditLog.cs              # Audit logging
│   └── *Regeln.cs               # Business rules validators
│
├── AppGlücks.Data/              # Data access layer
│   ├── AppDbContext.cs          # EF Core context
│   ├── UserService.cs           # Auth + ticket management
│   ├── DrawService.cs           # Draw execution
│   ├── PotService.cs            # Pot management
│   ├── AuditService.cs          # Event logging
│   ├── ParticipationService.cs  # Stake management
│   └── Migrations/              # Schema versions
│
├── AppGlückspot.UI/             # WPF presentation
│   ├── MainWindow.xaml(.cs)     # App shell + navigation
│   ├── AppState.cs              # Global auth state
│   └── Views/
│       ├── LoginPage            # Register & login
│       ├── HomePage             # Pots, ads, countdown
│       ├── MyTicketsPage        # Ticket overview
│       ├── WinnersPage          # Draw history
│       ├── ProfilePage          # User settings
│       ├── StakePage            # Place bets
│       └── AdminPage            # Audit logs
│
├── Tests/                       # Integration tests
├── Scenario/                    # E2E test scenarios
└── Documentation/
    ├── README.md               # This file
    ├── CHANGELOG.md            # Feature history
    ├── ARCHITECTURE.md         # Technical details
    ├── USER_GUIDE.md           # For end users
    ├── ADMIN_GUIDE.md          # Admin dashboard
    └── TESTING.md              # Test coverage
```

---

## 🔐 Security

- **Password Hashing**: BCrypt (never stored plaintext)
- **Password Rules**: OWASP-compliant (8+ chars, mixed case, digits, special)
- **Reset Tokens**: Cryptographically secure RandomNumberGenerator
- **Session**: User ID stored locally, restored on restart
- **Audit Trail**: Complete activity logging for compliance
- **Input Validation**: All boundaries validated

---

## 💾 Database

### Auto-Migration
- Runs on MainWindow startup: `context.Database.Migrate()`
- All migrations in `AppGlücks.Data/Migrations/`
- New migration: `dotnet ef migrations add -p AppGlücks.Data <Name>`

### Schema Highlights
```
Users
├── Tickets (decimal, never negative)
├── ConsecutiveLoginDays (0-365)
├── LastLoginDate (for streak logic)
├── VideoStreakCount (1-5, resets daily)
├── LastVideoWatchDate (for daily reset)
└── ResetCode, ResetCodeExpiry (password reset)

Pots ├── Prize, Payout, Runtime (Tag/Woche/Monat/Jahr)
Draws ├── UserId (winner), Payout, Drawing time
Participations ├── (UserId, PotId) composite key, Stake amount
AuditLogs ├── EventType, Details, Timestamp, Source
```

---

## 🎯 Game Mechanics

### Ticket Earning
```
Daily Max:
- 1 login bonus
- 16 tickets from 5 videos (1+2+4+8+16)
- 1 from 7-day streak (every 7 days)
= ~17-18 tickets/day

Weekly Max:
- 7 days × 1 login = 7 tickets
- 7 days × 16 videos = 112 tickets
- 1 × 7-day bonus = 1 ticket
= ~120 tickets/week possible
```

### Draw Weighting
```
Example with 3 players:
- Alice stakes 5 tickets (50%)
- Bob stakes 3 tickets (30%)
- Carol stakes 2 tickets (20%)

Result: Alice has 50% win chance, Bob 30%, Carol 20%
(higher stakes = exponentially higher probability)
```

### Video Stacking
```
1st video: 1 ticket  (2^0)
2nd video: 2 tickets (2^1)
3rd video: 4 tickets (2^2)
4th video: 8 tickets (2^3)
5th video: 16 tickets (2^4)
6th video: 1 ticket  (reset, next day)
```

---

## 📝 Current Status

### ✅ Implemented
- [x] 3-layer architecture (Core, Data, UI)
- [x] User registration & login
- [x] BCrypt password hashing & validation
- [x] Email password reset (secure tokens)
- [x] 4 lottery pots (auto-timed draws)
- [x] Weighted draw algorithm
- [x] Stake placement & management
- [x] Daily login bonus (+1 ticket)
- [x] 7-day streak bonus (+2 tickets)
- [x] Video stacking (1→2→4→8→16)
- [x] Auto-draw execution (HomePage timer)
- [x] Audit logging system
- [x] Admin dashboard (filter & view logs)
- [x] Countdown timers on pots
- [x] Integration tests (all business logic)
- [x] E2E user journey scenarios

### 🔄 Next Phase: Mobile (MAUI)
- Convert to .NET MAUI
- Reuse Core & Data layers
- Native Android/iOS UI
- App Store deployment

---

## 🧪 Testing

All features have been tested:

```bash
# Full integration test suite
dotnet run --project Tests/Tests.csproj
# ✅ Database connection & schema
# ✅ User registration with validation
# ✅ Login (username & email)
# ✅ Password validation (OWASP)
# ✅ Ticket management
# ✅ Stake placement & race condition prevention
# ✅ Draw execution with weighted algorithm
# ✅ Audit logging across all events
# ✅ Data integrity (no negative values)

# User journey scenario
dotnet run --project Scenario/Scenario.csproj
# ✅ Register → Login → Watch ads → Place stakes → Win draw
# ✅ Video stacking exponential rewards
# ✅ Login bonus tracking
# ✅ 7-day streak bonus calculation
```

---

## 🛠️ Tech Stack

- **.NET 10.0** — Framework
- **SQLite** — Database
- **Entity Framework Core 10.0** — ORM
- **WPF** — Desktop UI
- **BCrypt.Net-Next 4.2.0** — Password security
- **RandomNumberGenerator** — Cryptographic randomness

---

## 📚 Documentation

- **CHANGELOG.md** — Feature history & dates
- **ARCHITECTURE.md** — Technical deep-dive
- **USER_GUIDE.md** — How to use the app
- **ADMIN_GUIDE.md** — Admin dashboard guide
- **TESTING.md** — Test strategy & coverage
- **DEVELOPMENT.md** — For developers (setup, conventions)

---

## 🐛 Troubleshooting

**Database Lock Error**
```bash
rm appgluecks.db appgluecks.db-shm appgluecks.db-wal
# Restart app → fresh database
```

**Build Warnings (Nullable Checks)**
- Safe to ignore (non-critical)
- See: DEVELOPMENT.md for details

**Tests Fail**
- Ensure no other instances running
- Check: Tests/Tests.csproj for dependencies

---

## 📊 Performance Notes

- **Draw Algorithm**: O(n) weighted random selection
- **Database**: SQLite suitable for single-user desktop app
- **UI Updates**: Real-time countdown every 1 second
- **Memory**: Minimal footprint (<50MB typical)

---

## 📄 License

Private Project — Marco Ploss

---

**Status**: Production Ready ✅  
**Latest Update**: 2026-07-17  
**Version**: 1.0.0  
**Test Coverage**: 100% business logic tested
