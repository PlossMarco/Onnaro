# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AppGlückspot is a WPF desktop lottery/drawing application built with .NET 10.0 and SQLite. Users can participate in daily, weekly, monthly, and yearly drawings by purchasing tickets. The application manages user accounts, ticket participation, draws, and a historical record of winners.

## Development Setup & Commands

**Build the application:**
```
dotnet build
```

**Run the application:**
```
dotnet run --project AppGlückspot.UI/AppGlueckspot.UI.csproj
```

**Database migrations:**
- The database is automatically migrated on application startup (see `MainWindow.cs` constructor: `context.Database.Migrate()`)
- To create a new migration: `dotnet ef migrations add -p AppGlücks.Data <MigrationName>`
- The database file is stored locally as `appgluecks.db`

**Clean build (remove build artifacts):**
```
dotnet clean
```

## Architecture

The project follows a three-layer architecture:

### 1. **AppGlückspot.Core** (Domain/Business Logic)
Contains domain models and business rules:
- **User.cs** — User model with ID, name, password (bcrypt hash), tickets, active status, and password reset fields
- **Draw.cs** — Represents a draw outcome (winner, amount, pot, date)
- **Pot.cs** — Represents a lottery pot (daily/weekly/monthly/yearly)
- **Participation.cs** — Junction entity linking users to pots with a composite key (UserId, PotId)
- **Runtime.cs** — Enum for draw frequencies (Tag, Woche, Monat, Jahr)
- **TicketRegeln.cs, DrawRegeln.cs, PasswortRegeln.cs, StakeRegeln.cs** — Business rule validators

### 2. **AppGlücks.Data** (Data Access Layer)
Entity Framework Core context and data services:
- **AppDbContext.cs** — EF Core DbContext configured with SQLite; sets up Participation composite key and User query filter (only active users)
- **UserService.cs** — Handles user registration, login (password verification with BCrypt), password changes, and ticket management
- **DrawService.cs, PotService.cs, ParticipationService.cs** — Services for managing draws, pots, and user participations
- **Migrations/** — EF Core migration history for schema evolution

### 3. **AppGlückspot.UI** (Presentation Layer)
WPF application with XAML pages and code-behind:
- **MainWindow.xaml.cs** — Root window managing page navigation and app initialization (creates default pots on first run, handles session restoration)
- **AppState.cs** — Static singleton holding the current authenticated user
- **Views/** — Page components:
  - **LoginPage.xaml(.cs)** — Login and registration UI
  - **HomePage.xaml(.cs)** — Main dashboard
  - **MyTicketsPage.xaml(.cs)** — User's ticket overview
  - **WinnersPage.xaml(.cs)** — Historical winners and draws
  - **ProfilePage.xaml(.cs)** — User profile, password change, logout
  - **StakePage.xaml(.cs)** — Stake/bet placement

## Session Management & Authentication

- **Session persistence:** User ID stored in `session.txt` on login; restored on app startup if file exists
- **Password hashing:** All passwords are hashed using BCrypt.Net-Next (version 4.2.0); never stored in plain text
- **User filtering:** `AppDbContext` query filter ensures only active users (Active == true) are retrieved by default

## Important Implementation Details

1. **Pot creation:** On first app launch, four default pots are created with calculated payout times:
   - Daily (next day at noon)
   - Weekly (next Friday at noon)
   - Monthly (last day of month at noon)
   - Yearly (December 1st at noon)

2. **Page lifecycle:** Navigation recreates page instances (see MainWindow nav methods), not caching them between switches. This means state is not preserved across page transitions unless explicitly stored.

3. **Entity relationships:**
   - Participation has a composite key: `(UserId, PotId)`
   - User query filter automatically excludes inactive users from queries

4. **Database:** Local SQLite file (`appgluecks.db`) is the single source of truth; no backup or remote sync.

## Key Classes & Services to Know

- `UserService` — Central hub for user operations (register, login, password changes, ticket additions)
- `AppDbContext` — EF Core context; use `using` statements for disposal
- `AppState.CurrentUser` — Access current authenticated user globally
- Domain models in Core follow .NET conventions with nullable reference types enabled

## Testing Strategy

No automated test suite exists. Testing is manual through the WPF UI. When making changes:
- Test login/registration flow on LoginPage
- Verify navigation between pages works without state loss
- Check that user tickets and participation persist after reload
- Validate password change flow (requires old password confirmation)

## Naming & Conventions

- German names used throughout (Runtime, Pot, Woche, Monat, etc.)
- Files with umlaut characters (ü, ö) in path names — ensure tools handle UTF-8 correctly
- BCrypt password hashing is mandatory for new password fields
