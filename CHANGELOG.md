# Changelog

All notable changes are documented here. The product was released as AppGlückspot and renamed to Onnaro in July 2026; entries from before that date use the old name.

## [2.0.0] - 2026-07-24

### 🔄 Rewrite

The WPF desktop application was replaced by a full-stack system: NestJS + TypeORM against PostgreSQL, a React web client, and a React Native app built with Expo. All business logic was ported; the .NET projects were removed.

### 🏷️ Renamed to Onnaro

- Web and mobile UI, all email templates, PayPal and Stripe payout descriptions
- Packages `onnaro-ts`, `onnaro-backend`, `onnaro-frontend`, `onnaro-mobile`
- Docker containers `onnaro-db`, `onnaro-api`, `onnaro-web`, network `onnaro-network`
- Database renamed from `appglueckspot` to `onnaro`, contents preserved
- Android package `com.onnaro.android`, iOS bundle `com.onnaro.ios`, URL scheme `onnaro://`
- No production domain registered yet — `appglueckspot.de` remains a placeholder in the deployment templates

### 💰 Ticket Economy Reworked

- Video rewards now run a permanently repeating cycle of four steps (1→2→4→8) instead of five steps with a daily cap. Four steps is the longest cycle that still finances itself at a conservative €6 CPM.
- A ticket is worth €0.0015 of prize money, which puts the payout ratio at 69 % of ad revenue.
- Stake limits removed: any number of tickets, any number of times.
- The constants and their derivation live in `config/economy.ts`, guarded by `ticket.rules.spec.ts`.

### 📱 Mobile

- Rewarded video ads via AdMob — the only revenue source. A ticket is credited only after Google confirms the reward.
- EU consent flow before any ad request; personalised ads only after explicit consent.
- Runs on Google's official test IDs until an AdMob account exists.

### ⏱️ Draws

- Draws are settled by a backend scheduler running every minute, replacing the UI timer.
- Pots without participants are rolled over instead of drawn.

## [1.0.0] - 2026-07-17

### ✨ Major Features Implemented

#### Gamification System
- **Video Stacking**: Exponential ticket rewards (1→2→4→8→16 per video daily)
- **Daily Login Bonus**: +1 free ticket per login
- **7-Day Streak Bonus**: +2 bonus tickets after 7 consecutive logins, then reset

#### Lottery System
- **4 Lottery Pots**: Daily, Weekly, Monthly, Yearly
- **Automatic Draw Execution**: Draws happen at scheduled times
- **Weighted Draw Algorithm**: Higher stakes = higher win probability
- **Real-Time Countdowns**: Visual timers on each pot card

#### Authentication & Security
- **Secure Password Hashing**: BCrypt (never plaintext)
- **Dual-Mode Login**: Username OR email
- **Email Password Reset**: Cryptographically secure 32-character tokens, 1-hour expiry
- **Session Persistence**: Automatic user restoration on app restart
- **OWASP Password Validation**: 8+ chars, uppercase, lowercase, digits, special chars

#### Audit & Admin
- **Complete Audit Trail**: All user actions logged with timestamps
- **Admin Dashboard**: View and filter audit logs by event type or user ID
- **Event Types**: LOGIN, REGISTER, STAKE, DRAW, PASSWORD_CHANGE, LOGIN_BONUS, TICKET_ADD
- **Real-Time Statistics**: Event counters and filtering

#### User Experience
- **Profile Management**: Change password, view stats, logout
- **Ticket Overview**: See all participations and winnings
- **Winners Page**: View last 5 draws with payouts
- **HomePage Redesign**: 
  - Prominent pot cards with countdown timers
  - Watch ads button with clear visual feedback
  - Ticket status bar (my tickets, login streak, earned today)
  - Admin link for advanced users

### 🔧 Architecture & Code Quality

#### 3-Layer Architecture
- **Core Layer**: Domain models (User, Pot, Draw, Participation, AuditLog) + business rules
- **Data Layer**: EF Core context, services (User, Draw, Pot, Participation, Audit)
- **UI Layer**: WPF pages with MVVM-like separation

#### Business Rules & Validators
- `PasswortRegeln.cs` - OWASP-compliant password validation
- `DrawRegeln.cs` - Weighted random draw algorithm
- `TicketRegeln.cs` - Exponential video stacking
- `StakeRegeln.cs` - Stake validation (removed, merged into ParticipationService)

#### Services
- `UserService.cs` - Authentication, registration, ticket management, password reset
- `DrawService.cs` - Draw execution, cleanup of participations
- `PotService.cs` - Pot CRUD operations
- `ParticipationService.cs` - Stake management with race-condition prevention
- `AuditService.cs` - Event logging and retrieval

### 📊 Database

#### Schema Additions
```sql
-- New User columns
ALTER TABLE Users ADD ConsecutiveLoginDays INT DEFAULT 0;
ALTER TABLE Users ADD LastLoginDate DATETIME NULL;
ALTER TABLE Users ADD VideoStreakCount INT DEFAULT 0;
ALTER TABLE Users ADD LastVideoWatchDate DATETIME NULL;

-- New AuditLogs table
CREATE TABLE AuditLogs (
    Id INTEGER PRIMARY KEY,
    EventType TEXT(50) NOT NULL,
    UserId INTEGER NULL,
    Details TEXT NOT NULL,
    Timestamp DATETIME NOT NULL,
    Source TEXT NOT NULL
);
```

#### Migrations
- `20260717081354_AddAuditLog.cs` - Created AuditLogs table
- `20260717084812_AddTicketStackingAndLoginBonus.cs` - Added stacking & login streak fields

### 🧪 Testing

#### Test Coverage
- Database connection & auto-migration ✅
- User registration & duplicate prevention ✅
- Login (username & email) with wrong password rejection ✅
- Password validation (weak passwords rejected) ✅
- Ticket management (add ticket increments count) ✅
- Stake placement (invalid stakes rejected) ✅
- Draw execution (weighted winner selection) ✅
- Participations cleared after draw ✅
- Audit logging (all event types) ✅
- Data integrity (no negative tickets/prizes/stakes) ✅
- Video stacking (1→2→4→8→16 exponential) ✅
- Login bonus (1 ticket per login) ✅
- 7-day streak (2 bonus tickets + reset) ✅

#### Test Infrastructure
- `Tests/` project - Integration test suite
- `Scenario/` project - End-to-end user journey tests
- Full business logic verification

### 🐛 Bug Fixes

#### Countdown Timer Visibility
- Fixed pot countdown display (was invisible)
- Increased font size from 11pt to 14pt
- Added bold font weight
- Added color-coding (matches pot price color)
- Added default text "00:00:00" for immediate visibility

#### Database Issues
- Fixed migration duplicate column error (Email column)
- Resolved null-reference warnings (UI code)

### 📝 Documentation

#### Created
- `README.md` - Complete project overview
- `CHANGELOG.md` - This file
- `ARCHITECTURE.md` - Technical documentation
- `USER_GUIDE.md` - User-facing manual
- `ADMIN_GUIDE.md` - Admin dashboard guide
- `TESTING.md` - Test strategy & results
- `DEVELOPMENT.md` - Developer setup guide

### ⚡ Performance

- Draw algorithm: O(n) weighted selection
- Database: SQLite suitable for single-user desktop
- UI: 1-second countdown updates
- Memory: <50MB typical usage

### 🔒 Security Hardening

- Passwords: BCrypt hashing (never plaintext)
- Reset tokens: 32-char cryptographically secure
- Reset expiry: 1-hour window, one-time use
- Audit trail: Complete action logging
- Input validation: All boundary checks
- Race conditions: Ticket balance re-check after DB load in stakes

### 🚀 Performance Optimizations

- Lazy-load services (instantiate per-request)
- Database migrations cached in code
- Real-time timers (not polling database)
- Efficient LINQ queries

---

## Commits in this Release

- `4b646c6` - Make StakePage fully functional: betting on pots
- `396aa55` - Improve LoginPage UX: Email only for registration, toggle mode
- `13d3610` - Fix: Add using statement and suppress migration warning
- `10247c3` - Add email field and password reset functionality
- `dd5615e` - Add ScrollViewer to ProfilePage
- `775e585` - Fix migration duplicate column error (Email)
- `ad13a76` - Add Admin-Dashboard for Audit Log viewing and filtering
- `de67a4e` - Complete Phase 2 & 3: Admin-Dashboard + Full UI Testing
- `58ea7b9` - Add Ticket Stacking & Login Bonus Gamification Features

---

## Known Limitations

- Single-user desktop application (no multi-user network mode)
- SQLite suitable for local usage only
- No real ad system (placeholder button)
- No real payment processing
- Manual draw execution when HomePage timer fires

## Future Roadmap

### Phase 2: Mobile
- Convert to .NET MAUI
- Reuse Core & Data layers
- Native iOS/Android UI
- App Store publishing

### Phase 3: Backend
- ASP.NET Core API
- Multi-user authentication
- Real ad network integration
- Database server (SQL Server/PostgreSQL)
- Cloud deployment

### Phase 4: Features
- Real payment system
- Leaderboards
- Social features
- Push notifications
- Analytics dashboard

---

## Contributors

- Marco Ploss (primary developer)

## License

Private Project
