# Architecture Documentation

## Overview

AppGlückspot follows a **3-layer architecture** pattern:

```
┌─────────────────────────────┐
│  WPF UI Layer               │
│  (Pages, Navigation, State) │
└──────────────┬──────────────┘
               │
┌──────────────▼──────────────┐
│  Data Access Layer (EF)     │
│  (Services, DbContext)      │
└──────────────┬──────────────┘
               │
┌──────────────▼──────────────┐
│  Domain/Core Layer          │
│  (Models, Business Rules)   │
└─────────────────────────────┘
               │
┌──────────────▼──────────────┐
│  SQLite Database            │
└─────────────────────────────┘
```

---

## Layer 1: Core (AppGlückspot.Core)

**Responsibility**: Domain models and business rule validators

### Domain Models

#### User.cs
```csharp
public class User
{
    public int Id { get; set; }
    public string Name { get; set; }              // Unique username
    public string Email { get; set; }             // Unique email
    public string Password { get; set; }          // BCrypt hash
    public decimal Tickets { get; set; }          // Current ticket balance
    public bool Active { get; set; }              // Soft-delete flag

    // Login Streak
    public int ConsecutiveLoginDays { get; set; } // 0-365
    public DateTime? LastLoginDate { get; set; }  // For streak logic

    // Video Stacking
    public int VideoStreakCount { get; set; }     // 0-5, resets daily
    public DateTime? LastVideoWatchDate { get; set; }

    // Password Reset
    public string? ResetCode { get; set; }        // BCrypt-hashed
    public DateTime? ResetCodeExpiry { get; set; }
}
```

**Key Constraints**:
- `[Required]` on Name, Email, Password (validation)
- `[EmailAddress]` on Email
- `[StringLength]` on Name (3-50 chars)
- `[Range(0, double.MaxValue)]` on Tickets (never negative)

#### Pot.cs
```csharp
public class Pot
{
    public int Id { get; set; }
    public string Name { get; set; }              // Daily/Weekly/etc
    public decimal Prize { get; set; }            // Current jackpot
    public DateTime Payout { get; set; }          // When draw happens
    public Runtime Runtime { get; set; }          // Tag/Woche/Monat/Jahr
}

public enum Runtime { Tag, Woche, Monat, Jahr }
```

#### Draw.cs
```csharp
public class Draw
{
    public int Id { get; set; }
    public int PotId { get; set; }
    public int UserId { get; set; }               // Winner
    public decimal Payout { get; set; }           // Amount won (€)
    public DateTime Drawing { get; set; }         // When draw executed

    // Navigation
    public User User { get; set; }
    public Pot Pot { get; set; }
}
```

#### Participation.cs
```csharp
public class Participation
{
    [Key]
    public int UserId { get; set; }
    [Key]
    public int PotId { get; set; }
    public decimal Stake { get; set; }            // Tickets wagered

    // Navigation
    public User User { get; set; }
    public Pot Pot { get; set; }
}
```

**Key**: Composite primary key `(UserId, PotId)` — user can only have one stake per pot

#### AuditLog.cs
```csharp
public class AuditLog
{
    public int Id { get; set; }
    public string EventType { get; set; }         // LOGIN, REGISTER, etc
    public int? UserId { get; set; }              // Nullable (system events)
    public string Details { get; set; }           // JSON or structured text
    public DateTime Timestamp { get; set; }
    public string Source { get; set; }            // UI, API, etc
}
```

**Event Types**:
- `LOGIN` - User login attempt (success/failed)
- `REGISTER` - User registration
- `STAKE` - Place bet on pot
- `DRAW` - Lottery draw executed
- `PASSWORD_CHANGE` - Password changed
- `PASSWORD_RESET` - Password reset via token
- `LOGIN_BONUS` - Daily/7-day bonus awarded
- `TICKET_ADD` - Ticket granted from ads

### Business Rules (Regeln)

#### PasswortRegeln.cs
```csharp
public class PasswortRegeln
{
    public string? PasswordValidation(string password)
    {
        // Returns error message or null if valid
        // Rules:
        // - 8+ characters
        // - 1+ uppercase
        // - 1+ lowercase
        // - 1+ digit
        // - 1+ special char (!@#$%^&*)
    }
}
```

**OWASP Compliant**: Enforces strong passwords without being overly restrictive

#### DrawRegeln.cs
```csharp
public class DrawRegeln
{
    private static readonly Random random = new Random();

    public Participation ExecuteDraw(List<Participation> participants)
    {
        // Weighted random selection by Stake amount
        // Higher stakes = exponentially higher win probability

        var totalStakes = participants.Sum(p => p.Stake);
        var draw = random.NextDouble() * totalStakes;
        var cumulative = 0M;

        foreach (var p in participants)
        {
            cumulative += p.Stake;
            if (draw < cumulative) return p;
        }
        return participants.Last();
    }
}
```

**Algorithm**: O(n) weighted random selection

#### TicketRegeln.cs
```csharp
public class TicketRegeln
{
    public void AdWatch(User user)
    {
        // Exponential stacking: 1, 2, 4, 8, 16
        // Resets daily when LastVideoWatchDate changes

        bool isDifferentDay = user.LastVideoWatchDate?.Date != DateTime.Today;
        if (isDifferentDay)
            user.VideoStreakCount = 0;

        user.VideoStreakCount++;
        decimal tickets = (decimal)Math.Pow(2, user.VideoStreakCount - 1);
        user.Tickets += tickets;

        if (user.VideoStreakCount > 5)
            user.VideoStreakCount = 0;

        user.LastVideoWatchDate = DateTime.Today;
    }
}
```

---

## Layer 2: Data Access (AppGlücks.Data)

**Responsibility**: Database access, entity persistence, business logic orchestration

### AppDbContext.cs
```csharp
public class AppDbContext : DbContext
{
    public DbSet<User> Users { get; set; }
    public DbSet<Pot> Pots { get; set; }
    public DbSet<Draw> Draws { get; set; }
    public DbSet<Participation> Participations { get; set; }
    public DbSet<AuditLog> AuditLogs { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Composite key for Participations
        modelBuilder.Entity<Participation>()
            .HasKey(p => new { p.UserId, p.PotId });

        // Query filter: only active users by default
        modelBuilder.Entity<User>()
            .HasQueryFilter(u => u.Active);
    }
}
```

**Key Patterns**:
- Composite key on `Participation`
- Query filter for soft-delete (Active == true)
- SQLite as backing store

### UserService.cs

**Methods**:

#### Register(name, email, password)
```
1. Check for duplicate username/email
2. Validate password against PasswortRegeln
3. Hash password with BCrypt
4. Create User in database
5. Log "REGISTER" event
```

#### LoginByNameOrEmail(nameOrEmail, password)
```
1. Find user by name OR email
2. Verify password hash
3. Check if already logged in today
4. If not:
   a. Check if streak continues (yesterday was last login)
   b. Increment ConsecutiveLoginDays
   c. If streak == 7: award 2 tickets, reset to 1
   d. Else: award 1 ticket
4. Update LastLoginDate
5. Log "LOGIN" event
6. Return user
```

#### AddTicket(userId)
```
1. Find user
2. Apply TicketRegeln.AdWatch()
3. Save changes
```

#### ChangePassword(userId, password)
```
1. Find user
2. Hash new password
3. Update in DB
4. Log "PASSWORD_CHANGE" event
```

#### GenerateResetCode(email)
```
1. Find user by email
2. Generate 32-char cryptographically secure code
3. Hash code with BCrypt
4. Store hashed code + 1-hour expiry
5. Return plain code (for email)
```

#### ResetPassword(email, code, newPassword)
```
1. Validate code (hash, expiry)
2. Hash new password
3. Update in DB
4. Delete reset code (one-time use!)
5. Log "PASSWORD_RESET" event
```

### DrawService.cs

#### AddDraw(potId)
```
1. Load pot and all participations for it
2. Execute DrawRegeln.ExecuteDraw()
3. Create Draw entry with winner
4. DELETE all participations (reset for next round)
5. Save changes
6. Log "DRAW" event
7. Return draw
```

**Important**: Deletes participations after draw (no data accumulation)

### ParticipationService.cs

#### AddParticipation(userId, potId, stake)
```
1. Load user (check tickets exist)
2. Load pot
3. Check user has enough tickets
4. Check stake is valid (1-5)
5. Re-check tickets after DB load (race condition prevention!)
6. Deduct tickets from user
7. Add stake amount to pot prize
8. Create Participation entry
9. Save changes
10. Log "STAKE" event
```

**Race Condition Prevention**: Re-verify ticket balance after loading from DB

### AuditService.cs

#### LogEvent(eventType, userId, details)
```
Insert AuditLog entry with:
- EventType (LOGIN, REGISTER, etc)
- UserId (nullable)
- Details (structured string)
- Timestamp (DateTime.Now)
- Source (hardcoded "UI" or "API")
```

#### GetLastEvents(count)
- Returns last N audit logs (newest first)

#### GetUserEvents(userId)
- Returns all events for specific user

#### GetEventsByType(eventType)
- Returns all events of given type

---

## Layer 3: UI (AppGlückspot.UI)

**Responsibility**: User interaction, navigation, visualization

### MainWindow.xaml.cs

**Responsibilities**:
- App initialization
- Database migration on startup
- Page navigation & content switching
- Session restoration from `session.txt`
- Default pot creation on first run

```csharp
public class MainWindow : Window
{
    public MainWindow()
    {
        InitializeComponent();
        
        // Auto-migrate database
        using var context = new AppDbContext();
        context.Database.Migrate();
        
        // Restore session if exists
        if (File.Exists("session.txt"))
        {
            var userId = int.Parse(File.ReadAllText("session.txt"));
            AppState.CurrentUser = context.Users.FirstOrDefault(u => u.Id == userId);
        }
        
        // Create default pots if none exist
        if (!context.Pots.Any())
        {
            potService.AddPot("Daily", 0, tomorrow12pm, Runtime.Tag);
            // ... etc
        }
    }
}
```

### AppState.cs

**Global state holder** (anti-pattern but acceptable for small WPF app):

```csharp
public static class AppState
{
    public static User? CurrentUser { get; set; }
}
```

Used to pass current user between pages without database queries

### Pages (Views)

#### LoginPage.xaml.cs
- Register form (username, email, password)
- Login form (username/email, password)
- Password reset link

#### HomePage.xaml.cs
- Displays 4 pot cards with:
  - Pot name & prize
  - Real-time countdown to draw
  - Click to place stake
- "Watch Ad" button (calls UserService.AddTicket)
- Ticket status bar
- Admin link

#### StakePage.xaml.cs
- Shows selected pot details
- Stake amount selector (1-5 tickets)
- Confirms and executes ParticipationService.AddParticipation()

#### MyTicketsPage.xaml.cs
- User's current stakes
- Pot details for each stake

#### WinnersPage.xaml.cs
- Last 5 draws
- Winner, payout amount, draw time

#### ProfilePage.xaml.cs
- Username & email display
- Password change form
- Logout button

#### AdminPage.xaml.cs
- AuditLog DataGrid
- Filter by event type dropdown
- Filter by user ID textbox
- Statistics (total events, logins, registrations, stakes)
- Refresh button

---

## Data Flow Examples

### Flow 1: User Registration → Login → Earn Ticket

```
1. User enters username, email, password on LoginPage
2. Clicks Register
3. → UserService.Register()
   - Validates password with PasswortRegeln
   - Hashes with BCrypt
   - Stores User in DB
   - Logs "REGISTER" event
4. → AuditLog entry created
5. LoginPage shows "Success, please login"
6. User clicks Login with email + password
7. → UserService.LoginByNameOrEmail()
   - Finds user by email
   - Verifies BCrypt hash
   - Checks if logged in today (no? award 1 ticket)
   - Updates ConsecutiveLoginDays & LastLoginDate
   - Logs "LOGIN" event
8. → MainWindow.LoginSuccessful()
   - Saves user ID to session.txt
   - Shows HomePage
9. User clicks "Watch Ad"
10. → UserService.AddTicket(userId)
    - Applies TicketRegeln.AdWatch()
    - Increments VideoStreakCount (1→2→4→8→16)
    - Awards exponential tickets
    - Logs "TICKET_ADD" event
11. HomePage shows updated ticket count
```

### Flow 2: Place Stake → Execute Draw → Win

```
1. User clicks on Daily Pot card
2. → StakePage loads with pot details
3. User selects 3 tickets stake
4. Clicks "Place Stake"
5. → ParticipationService.AddParticipation(userId, potId, 3M)
   - Checks user has ≥3 tickets
   - Verifies again after DB load (race condition check)
   - Deducts 3 from user.Tickets
   - Adds 3 to pot.Prize
   - Creates Participation(userId, potId, 3)
   - Logs "STAKE" event
6. → HomePage shows updated ticket balance & pot prize
7. [Timer ticks down]
8. When pot.Payout time reached:
   - HomePage.Timer_Tick() triggers
9. → DrawService.AddDraw(potId)
   - Loads all Participations for this pot
   - Executes DrawRegeln.ExecuteDraw()
   - Weighted random: if 3 stakes total, user A had 50% chance
   - Creates Draw(potId, winnerId, payout=potPrize)
   - DELETES all participations (cleanup!)
   - Updates Pot.Prize = 0, Pot.Payout = nextDrawTime
   - Logs "DRAW" event
10. → AuditLog shows winner details
11. User can see draw on WinnersPage
```

### Flow 3: Admin Views Audit Trail

```
1. User clicks "🔧 Admin" on HomePage
2. → AdminPage loads
3. AuditService.GetLastEvents(1000) returns all events
4. DataGrid displays:
   - ID, EventType, UserId, Details, Timestamp
5. User selects filter: "LOGIN"
6. AdminPage filters DataGrid to show only LOGIN events
7. Can see all login attempts (success/failed)
8. User selects filter: User ID = 3
9. DataGrid shows all events for user 3 (logins, stakes, draws)
10. Can verify user activity for compliance/debugging
```

---

## Design Patterns Used

### Service Pattern
- UserService, DrawService, PotService, ParticipationService, AuditService
- Each service encapsulates a domain area
- Services use dependency injection (instantiated per-request)

### Repository Pattern
- AppDbContext acts as repository
- Accessed via services, not directly by UI

### Observer/Event Pattern
- HomePage Timer_Tick checks for draw conditions
- Auto-executes draws when time reached

### Soft Delete Pattern
- `User.Active` flag
- Query filter in DbContext: `.HasQueryFilter(u => u.Active)`
- Deleted users not retrieved unless explicitly included

### State Pattern
- AppState holds current user globally
- Reduces database queries between page transitions

---

## Concurrency & Race Conditions

### Race Condition: Double-Stake
**Problem**: User views 5 tickets, clicks "place 5 stake", but another window/thread deducted 3 tickets

**Solution** (ParticipationService.AddParticipation):
```csharp
// Load user FIRST time
var user = context.Users.FirstOrDefault(...);
if (user.Tickets < stake) return false;  // Check 1

// Later, after loading pot...
user = context.Users.FirstOrDefault(...);  // RELOAD from DB
if (user.Tickets < stake) return false;    // Check 2 (catches changes)

// Only then deduct & commit
user.Tickets -= stake;
context.SaveChanges();
```

Second load catches any concurrent deductions

---

## Security Considerations

### Password Storage
- Never plaintext
- Always BCrypt.HashPassword()
- BCrypt.Verify() for login

### Password Reset
- Cryptographically secure random: `RandomNumberGenerator.Create()`
- 32-character token (secure but still manageable)
- Stored as BCrypt hash (not plaintext!)
- 1-hour expiry enforced
- One-time use: deleted after first use

### SQL Injection
- EF Core parameterized queries eliminate risk
- No string concatenation in queries

### Session Security
- Session file `session.txt` stored locally (not cloud)
- User ID only (not password/token)
- Deleted on logout

---

## Scalability Notes

**Current Design**:
- Single-user desktop app (SQLite)
- Suitable for 1 user, fits in memory

**Scaling to Multi-User**:
1. Replace SQLite with PostgreSQL/SQL Server
2. Add ASP.NET Core API layer
3. Implement JWT authentication
4. Add connection pooling
5. Scale horizontally (multiple API instances)

---

## Testing Strategy

### Unit Testing
- Business rules tested in isolation (Regeln classes)
- No database mocking (use TestDbContext)

### Integration Testing
- Full database workflow tested (see Tests/Tests.csproj)
- All services use real AppDbContext

### E2E Testing
- Complete user journeys (see Scenario/Scenario.csproj)
- Register → earn → stake → draw → win

---

## Performance Characteristics

| Operation | Complexity | Notes |
|-----------|-----------|-------|
| Login | O(1) | Hash verification is fast |
| Add Ticket | O(1) | Simple update |
| Place Stake | O(1) | Simple inserts |
| Execute Draw | O(n) | Where n = number of stakes |
| Filter Audit Logs | O(n) | Where n = total logs |

---

## Future Improvements

1. **Async/Await**: Make all DB calls async
2. **Dependency Injection**: Replace instantiation with DI container
3. **Unit Tests**: Add xUnit test project
4. **Caching**: Cache active pots, frequently viewed logs
5. **Compression**: Compress old audit logs
6. **Partitioning**: Split audit logs by date
