# AppGlückspot

**Vision:** Menschen eine Chance auf Glück geben, OHNE in Sucht oder finanzielle Risiken zu führen.

Ein WPF Desktop Lottery-Application in .NET 10.0 mit SQLite, entwickelt als Schulprojekt und Herzensproject.

---

## Quick Start

**Build:**
```bash
dotnet build
```

**Run:**
```bash
dotnet run --project AppGlückspot.UI/AppGlueckspot.UI.csproj
```

**Database:**
- Auto-migrated on startup
- Local file: `appgluecks.db`
- New migration: `dotnet ef migrations add -p AppGlücks.Data <Name>`

---

## Architecture

3-Layer Pattern:
- **Core** — Domain models & business rules
- **Data** — EF Core context & services
- **UI** — WPF pages & navigation

---

## Current Features ✅

- User registration & login (BCrypt hashing)
- 4 default pots (daily/weekly/monthly/yearly)
- Betting on pots with tickets
- Automatic draw execution (winner selection)
- Historical winners view
- Email-based password reset
- User profile & ticket management

---

## TODO: C# Roadmap (14 Days)

### 1. Auto-Draw System 🔴 CRITICAL
- [ ] Background service/Timer for automatic draw execution
- [ ] Check pots on app startup + polling interval
- [ ] Execute draw when `Pot.Payout` time reached
- [ ] Award winning ticket amount to winner

**Why:** Core feature for draws to work without manual triggers

---

### 2. Login Streak Reward
- [ ] Add `LastLoginDate` & `CurrentStreak` fields to User model
- [ ] Create migration
- [ ] Check streak on each login (UserService)
- [ ] Grant +1 ticket per day (consecutive)
- [ ] Day 7 bonus: +1 extra ticket (2 total)
- [ ] Reset to Day 1 after Day 7 or if missed day
- [ ] Show streak on HomePage

**Why:** Encourage daily engagement without addiction (soft limit at 7 days)

---

### 3. Ad-Viewing Reward System
- [ ] Add `AdsWatchedToday` counter to User model
- [ ] Create migration
- [ ] New page or HomePage section: "Watch Ad"
- [ ] Placeholder ad system (button click = "watched")
- [ ] Award tickets exponentially:
  - Ad 1 → +1 ticket
  - Ad 2 → +2 tickets
  - Ad 3 → +4 tickets
  - Ad 4 → +8 tickets
  - Ad 5 → +16 tickets
  - Reset after 5 ads
- [ ] Reset counter daily at midnight
- [ ] Show progress on UI

**Why:** Alternative way to earn without spending real money; exponential curve encourages consistent viewing

---

## Next Phase: Android Conversion

After C# is complete:
1. Convert to Xamarin.Forms or .NET MAUI
2. Reuse Core & Data layers (with mobile adaptations)
3. Complete UI rewrite for mobile
4. Publish to App Stores

---

## Tech Stack

- **.NET 10.0** — Framework
- **SQLite** — Database
- **Entity Framework Core** — ORM
- **WPF** — UI Framework
- **BCrypt.Net-Next 4.2.0** — Password hashing

---

## Notes

- All passwords hashed with BCrypt (never plain text)
- Session persistence via `session.txt`
- User filtering: only active users (Active == true)
- No automated test suite — manual UI testing
