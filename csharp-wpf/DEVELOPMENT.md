# Development Guide

For developers working on AppGlückspot codebase.

## Prerequisites

- .NET 10.0 SDK
- Windows 10/11 (for WPF)
- Git
- Visual Studio Code or Visual Studio (recommended)
- SQLite tools (optional, for debugging)

## Setup

### 1. Clone Repository

```bash
git clone <repo-url>
cd AppGlückspot
```

### 2. Restore Dependencies

```bash
dotnet restore
```

### 3. Build

```bash
dotnet build
```

### 4. Run

```bash
dotnet run --project AppGlückspot.UI/AppGlueckspot.UI.csproj
```

### 5. Verify Setup

- [ ] App window opens
- [ ] LoginPage displays
- [ ] Database file `appgluecks.db` created
- [ ] No errors in console

## Project Structure

```
AppGlückspot/
├── AppGlückspot.Core/              # Domain models
│   ├── User.cs
│   ├── Pot.cs, Draw.cs, Participation.cs
│   ├── AuditLog.cs
│   └── *Regeln.cs                  # Business rules
│
├── AppGlücks.Data/                 # Data access layer
│   ├── AppDbContext.cs
│   ├── *Service.cs                 # Domain services
│   └── Migrations/
│
├── AppGlückspot.UI/                # WPF presentation
│   ├── MainWindow.xaml(.cs)
│   ├── AppState.cs
│   └── Views/
│       ├── LoginPage.xaml(.cs)
│       ├── HomePage.xaml(.cs)
│       ├── MyTicketsPage.xaml(.cs)
│       ├── WinnersPage.xaml(.cs)
│       ├── ProfilePage.xaml(.cs)
│       ├── StakePage.xaml(.cs)
│       └── AdminPage.xaml(.cs)
│
├── Tests/                          # Integration tests
└── Scenario/                       # E2E tests
```

## Development Workflow

### 1. Create a Feature Branch

```bash
git checkout -b feature/ticket-stacking
# or
git checkout -b fix/countdown-display
```

### 2. Make Changes

Edit files in your preferred editor:
- **Visual Studio**: Full IDE experience
- **VS Code**: Lightweight, C# extension recommended
- **Notepad++**: Minimal, text-only

### 3. Run Tests Locally

```bash
# Integration tests (all business logic)
dotnet run --project Tests/Tests.csproj

# E2E scenario tests
dotnet run --project Scenario/Scenario.csproj

# Build without running
dotnet build --no-restore
```

### 4. Verify UI Changes

```bash
# Run the app to test UI changes
dotnet run --project AppGlückspot.UI/AppGlueckspot.UI.csproj
```

### 5. Commit

```bash
git add .
git commit -m "Add feature description"
```

### 6. Push

```bash
git push origin feature/your-feature-name
```

## Common Development Tasks

### Add New Model Property

**Example**: Add `last_activity_date` to User

1. **Edit** `AppGlückspot.Core/User.cs`:
   ```csharp
   public DateTime? LastActivityDate { get; set; }
   ```

2. **Create Migration**:
   ```bash
   dotnet ef migrations add AddLastActivityDateToUser -p AppGlücks.Data
   ```

3. **Verify** migration in `AppGlücks.Data/Migrations/`:
   ```csharp
   migrationBuilder.AddColumn<DateTime>(
       name: "LastActivityDate",
       table: "Users",
       nullable: true);
   ```

4. **Update** any services that use User
5. **Test**: Run `dotnet run --project Tests/Tests.csproj`

### Add New Service Method

**Example**: Add `GetUserTicketHistory()` method

1. **Edit** `AppGlücks.Data/UserService.cs`:
   ```csharp
   public List<AuditLog> GetUserTicketHistory(int userId)
   {
       using var context = new AppDbContext();
       return context.AuditLogs
           .Where(l => l.UserId == userId && l.EventType == "TICKET_ADD")
           .OrderByDescending(l => l.Timestamp)
           .ToList();
   }
   ```

2. **Test** in scenario test:
   ```bash
   # Add test case in Scenario/Program.cs
   # Re-run: dotnet run --project Scenario/Scenario.csproj
   ```

3. **Document** in ARCHITECTURE.md if complex

### Add New WPF Page

**Example**: Add `StatisticsPage`

1. **Create** `AppGlückspot.UI/Views/StatisticsPage.xaml`:
   ```xml
   <UserControl x:Class="AppGlueckspot.UI.Views.StatisticsPage"
                xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
       <StackPanel Margin="20">
           <TextBlock Text="Statistics" FontSize="24" FontWeight="Bold"/>
           <!-- Your UI here -->
       </StackPanel>
   </UserControl>
   ```

2. **Create** `AppGlückspot.UI/Views/StatisticsPage.xaml.cs`:
   ```csharp
   public partial class StatisticsPage : UserControl
   {
       public StatisticsPage()
       {
           InitializeComponent();
       }
   }
   ```

3. **Add Navigation** in `MainWindow.xaml(.cs)`:
   ```xaml
   <Button Content="📊 Stats" Click="NavStatistics_Click"/>
   ```
   ```csharp
   private void NavStatistics_Click(object sender, RoutedEventArgs e)
   {
       MainContent.Content = new StatisticsPage();
   }
   ```

4. **Test** app to verify page displays

### Debug Database Issues

```bash
# 1. Delete corrupted database
rm appgluecks.db appgluecks.db-shm appgluecks.db-wal

# 2. Restart app (recreates with fresh schema)
dotnet run --project AppGlückspot.UI/AppGlueckspot.UI.csproj

# 3. Run tests to verify
dotnet run --project Tests/Tests.csproj
```

## Code Conventions

### Naming
- **PascalCase**: Classes, methods, properties
- **camelCase**: Local variables, parameters
- **UPPER_SNAKE_CASE**: Constants

### File Organization
- One public class per file
- File name matches class name
- Order: using statements, namespace, class definition

### Comments
- **No verbose comments** - code should be self-documenting
- **Comment the WHY**, not the WHAT
- **Method summaries** for public methods (XML doc comments):
  ```csharp
  /// <summary>
  /// Grants a ticket to user from watching ad.
  /// Implements exponential stacking (1→2→4→8→16) with daily reset.
  /// </summary>
  ```

### Async/Await
- Not used currently (small, single-user app)
- Use `async/await` if converting to ASP.NET Core
- All database calls should be `await context.SaveChangesAsync()`

### Error Handling
- Null checks at service boundaries (before queries)
- Exception logging via AuditService
- No silent failures - throw or log

### Security
- **Never** store passwords in plaintext
- Always use **BCrypt.HashPassword()** for passwords
- Always use **RandomNumberGenerator** for tokens
- Parameterized queries (EF Core default)
- Validate input at boundaries

## Database Migrations

### Create Migration

```bash
dotnet ef migrations add MigrationName -p AppGlücks.Data
```

### Apply Migrations

Automatic on app startup:
```csharp
using var context = new AppDbContext();
context.Database.Migrate();  // In MainWindow.cs
```

Or manually:
```bash
dotnet ef database update -p AppGlücks.Data
```

### Remove Last Migration

```bash
dotnet ef migrations remove -p AppGlücks.Data
```

### View Applied Migrations

```bash
# In app code:
var migrations = context.Database.GetAppliedMigrations();
foreach (var m in migrations) Console.WriteLine(m);
```

## Debugging

### Enable Verbose Logging

```csharp
// In AppDbContext.OnConfiguring:
optionsBuilder.EnableSensitiveDataLogging();
optionsBuilder.LogTo(Console.WriteLine);
```

### Inspect User Object

```csharp
var user = userService.LoginByNameOrEmail("john", "password");
Console.WriteLine($"ID: {user?.Id}");
Console.WriteLine($"Tickets: {user?.Tickets}");
Console.WriteLine($"ConsecutiveLoginDays: {user?.ConsecutiveLoginDays}");
```

### Check Database State

```bash
# View raw SQLite data (install sqlite3 tool)
sqlite3 appgluecks.db
> SELECT * FROM Users;
> SELECT * FROM AuditLogs WHERE EventType = 'LOGIN';
> .quit
```

## Testing Checklist

Before committing, run:

```bash
# 1. Build check
dotnet build

# 2. Integration tests
dotnet run --project Tests/Tests.csproj

# 3. E2E tests
dotnet run --project Scenario/Scenario.csproj

# 4. Manual UI test (do basic flow)
dotnet run --project AppGlückspot.UI/AppGlueckspot.UI.csproj
# - Register account
# - Login
# - Watch ad
# - Place stake
# - Check winner
# - View admin dashboard
```

## Performance Optimization

### Lazy Loading (Not Used)
- All entities eagerly loaded
- Future: Consider lazy loading for large datasets

### Caching (Future)
- Cache active pots
- Cache recent draws
- 1-minute TTL on cached items

### Query Optimization
- Use `.ToList()` at end of LINQ chains
- Index frequently-queried fields:
  - User.Name, User.Email
  - Draw.UserId, Draw.PotId
  - AuditLog.EventType, AuditLog.Timestamp

## Troubleshooting

### Build Error: "No such file"

**Problem**: Can't find `AppGlücks.Data/AppDbContext.cs`
**Solution**: Check file path uses correct umlaut characters

```bash
# List files with umlaut
ls "AppGl"*".Data"
```

### Build Error: "Type X is not defined"

**Problem**: Missing using statement
**Solution**: Add at top of file:
```csharp
using AppGlueckspot.Core;
using AppGlueckspot.Data;
```

### Runtime Error: "Database is locked"

**Problem**: File is in use by another process
**Solution**:
```bash
# Kill app instances
pkill -f AppGlueckspot.UI

# Delete database
rm appgluecks.db*

# Restart
dotnet run --project AppGlückspot.UI/AppGlueckspot.UI.csproj
```

### Test Fails: Random Values

**Problem**: Test expects exact ticket count, gets different value
**Solution**: Likely date-based issue (midnight crossed during test)
- Add `DateTime.Today` checks
- Test doesn't run overnight
- Mock DateTime for deterministic tests

## Tools & Extensions

### Recommended VS Code Extensions
- C# (official Microsoft)
- C# Dev Kit
- SQLite Viewer
- Prettier (for XAML formatting)

### Visual Studio
- SQL Server Object Explorer (for database inspection)
- NuGet Package Manager
- Unit Test Explorer

### Command-Line Tools
```bash
# SQLite inspect
sqlite3 appgluecks.db

# Code analysis
dotnet analyzers

# Git visualization
gitk --all

# Dotnet info
dotnet --info
```

## Release Checklist

Before shipping a release:

- [ ] All tests pass (`dotnet run --project Tests/Tests.csproj`)
- [ ] E2E tests pass (`dotnet run --project Scenario/Scenario.csproj`)
- [ ] Manual UI test completed
- [ ] No console errors or warnings
- [ ] Update CHANGELOG.md
- [ ] Update version in .csproj files
- [ ] Create git tag: `git tag v1.0.1`
- [ ] Push tag: `git push origin v1.0.1`
- [ ] Create GitHub release notes
- [ ] Archive stable database backup

## Contributing

1. **Fork** or create feature branch
2. **Make changes** following conventions above
3. **Test locally** with all test suites
4. **Commit** with clear messages
5. **Push** to origin
6. **Create Pull Request** with description

## Resources

- [Entity Framework Core Docs](https://docs.microsoft.com/en-us/ef/core/)
- [WPF Docs](https://docs.microsoft.com/en-us/dotnet/framework/wpf/)
- [C# Language Reference](https://docs.microsoft.com/en-us/dotnet/csharp/)
- [SQLite Docs](https://www.sqlite.org/docs.html)
- [BCrypt.Net-Next](https://github.com/BcryptNET/bcrypt.net)

## Support

Questions? Check:
1. [README.md](README.md) - Project overview
2. [ARCHITECTURE.md](ARCHITECTURE.md) - Technical details
3. [TESTING.md](TESTING.md) - Test strategy
4. Source code comments
5. Git commit history for context

---

**Last Updated**: 2026-07-17  
**Maintained by**: Marco Ploss
