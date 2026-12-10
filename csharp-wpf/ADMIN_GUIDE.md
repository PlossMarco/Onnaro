# Admin Guide - Audit Dashboard

The Admin Dashboard provides complete visibility into all user activity and system events.

## Accessing the Admin Dashboard

1. **Login to the app**
2. Navigate to **HomePage**
3. Click the **"🔧 Admin"** link (bottom right)
4. **AdminPage** opens showing audit logs

---

## Dashboard Overview

### Statistics Panel (Top Right)

Four cards showing real-time stats:

| Card | Shows | Example |
|------|-------|---------|
| Total Events | All audit log entries | 342 |
| Logins | LOGIN events | 68 |
| Registrations | REGISTER events | 12 |
| Stakes Placed | STAKE events | 47 |

Updates when you apply filters.

### Audit Log Table

Shows all logged events:

| Column | Content |
|--------|---------|
| **ID** | Unique event ID |
| **Event Type** | LOGIN, REGISTER, STAKE, DRAW, PASSWORD_CHANGE, LOGIN_BONUS, TICKET_ADD |
| **User ID** | User who triggered event (or null for system events) |
| **Details** | Structured info (success/failure, amounts, reasons) |
| **Timestamp** | When event occurred (ISO format) |
| **Source** | Where event came from (UI, API, System) |

---

## Filtering

### Filter by Event Type

1. Click **"Filter by Event Type"** dropdown
2. Select one:
   - **All Events** (default - shows everything)
   - **REGISTER** (new accounts created)
   - **LOGIN** (login attempts)
   - **STAKE** (bets placed)
   - **DRAW** (lottery draws executed)
   - **PASSWORD_CHANGE** (password changes)
   - **PASSWORD_RESET** (password reset via token)
   - **LOGIN_BONUS** (daily/7-day bonuses awarded)
   - **TICKET_ADD** (tickets granted from ads)

3. Click **"Apply Filter"**

### Filter by User ID

1. In **"Filter by User ID"** textbox, enter user ID (e.g., "3")
2. Leave empty to see all users
3. Click **"Apply Filter"**

### Combine Filters

You can combine both:
- **Event Type**: STAKE
- **User ID**: 5
- Result: All stakes placed by User ID 5

---

## Event Types Explained

### LOGIN
```
Details: "success" or "failed - wrong password"
Example: User tries to login
Why track: Identify login attempts, suspicious activity, failed attempts
```

### REGISTER
```
Details: "success - email: john@example.com" or "failed - duplicate username"
Example: New user creates account
Why track: Audit trail of account creation
```

### STAKE
```
Details: "success - pot_id: 2, stake: 3" or "failed - insufficient tickets"
Example: User places bet
Why track: Track betting activity, identify issues, audit prize pool growth
```

### DRAW
```
Details: "winner_id: 5, pot_id: 1, payout: 15.50"
Example: Lottery draw executes
Why track: Complete draw history, verify randomness, track payouts
```

### PASSWORD_CHANGE
```
Details: "success" or "failed - user not found"
Example: User changes password in Profile
Why track: Security audit, identify unauthorized changes
```

### PASSWORD_RESET
```
Details: "success" or "failed - invalid reset code"
Example: User resets forgotten password
Why track: Security audit, track reset attempts
```

### LOGIN_BONUS
```
Details: "daily login bonus: 1 ticket (streak: 3/7)" or "7-day streak! awarded 2 bonus tickets"
Example: User gets daily login ticket
Why track: Verify bonus system working, audit ticket distribution
```

### TICKET_ADD
```
Details: "success - amount: 8"
Example: User watches ad, gets exponential tickets
Why track: Audit ticket distribution, verify stacking works
```

---

## Common Queries

### Find All Failed Logins

1. Filter by Event Type: **LOGIN**
2. Scan "Details" column for **"failed"** entries
3. Identify users with repeated failed attempts
4. **Action**: Flag potentially suspicious activity

### Track User Activity

1. Filter by User ID: **[enter user ID]**
2. See complete timeline for that user:
   - When they registered
   - All logins (with dates)
   - All stakes (with amounts)
   - Any draws they won
   - Password changes
   - Bonuses received

### Verify Draw History

1. Filter by Event Type: **DRAW**
2. See all lottery draws:
   - Winner ID
   - Pot ID (1=Daily, 2=Weekly, 3=Monthly, 4=Yearly)
   - Payout amount
   - Exact timestamp

### Check Bonus Distribution

1. Filter by Event Type: **LOGIN_BONUS**
2. Verify users getting correct bonuses:
   - Daily bonuses (1 ticket)
   - 7-day streak bonuses (2 tickets)
3. Identify users close to 7-day milestone

### Audit Ticket Economy

1. Get all TICKET_ADD events
2. Sum tickets distributed
3. Verify against expected (users × days × stacking)
4. Check for anomalies

---

## Performance Notes

### Current Implementation
- All events stored in SQLite AuditLogs table
- Queries retrieved in real-time
- No pagination (table shows all at once)

### With Large Datasets
- 100+ events: Still fast
- 1000+ events: Consider pagination
- 10,000+ events: Consider archiving old logs

**Optimization**: In future, add:
- Date range filter
- Pagination
- Archive old logs (>6 months)
- Search by username instead of ID

---

## Security Considerations

### Who Can Access?

Currently: Anyone logged in can see full audit trail.

**Future Improvements**:
- Role-based access (admin-only)
- Hide sensitive details (password reset codes)
- IP-based restrictions
- Audit log encryption

### What's Logged?

Everything except:
- Plaintext passwords (stored as hashes)
- Reset token codes (stored as hashes)
- Payment info (not implemented yet)

All logged events are immutable (never deleted).

---

## Troubleshooting

### Dashboard Won't Load

**Problem**: AdminPage shows blank
**Solution**: 
- Logout and login again
- Check database is running
- Verify AppDbContext is initialized

### Filters Don't Work

**Problem**: "Apply Filter" button does nothing
**Solution**:
- Check Event Type dropdown isn't set to empty
- User ID textbox can be empty (means all users)
- Click refresh button to reset

### Table Shows No Events

**Problem**: AuditLog table is empty
**Solution**:
- App hasn't been used yet (no events to log)
- Run test scenario: `dotnet run --project Scenario/Scenario.csproj`
- This generates sample events
- Reload AdminPage

### Performance Slow

**Problem**: Dashboard lags with many events
**Solution**:
- Filter by Event Type to reduce data
- Filter by User ID to narrow scope
- In future versions: add pagination

---

## Compliance & Auditing

### For Compliance Officers

Audit logs provide:
- ✅ Complete user activity trail
- ✅ Draw result verification
- ✅ Ticket distribution audit
- ✅ Security event tracking (login failures, password changes)
- ✅ Immutable records (never deleted, append-only)

### Export Data (Future)

Currently: Copy from DataGrid manually

Future:
```bash
Export to CSV
Export to Excel
Export to JSON
```

---

## Admin Tasks

### Daily Checks

1. **Verify Draw Execution**
   - Filter by DRAW
   - Check latest draws executed on time
   
2. **Monitor Failed Logins**
   - Filter by LOGIN
   - Scan for repeated failures (brute force?)
   - Flag suspicious patterns

3. **Confirm Bonus Distribution**
   - Filter by LOGIN_BONUS
   - Spot-check a few users
   - Verify streak tracking works

### Weekly Checks

1. **User Growth**
   - Count REGISTER events this week
   - Compare to last week

2. **Activity Levels**
   - Total STAKE events
   - Compare to expected

3. **System Health**
   - No unusual errors in details
   - All draws executed successfully

### Monthly Checks

1. **Ticket Economy**
   - Sum all TICKET_ADD amounts
   - Sum all STAKE amounts wagered
   - Verify prizes distributed correctly

2. **User Retention**
   - Count unique users who logged in
   - Compare to previous months

3. **System Reliability**
   - No failed DRAW events
   - All password resets successful
   - No data inconsistencies

---

## Advanced Features (Future)

Planned enhancements:
- [ ] Real-time event stream (WebSocket)
- [ ] Date range filtering
- [ ] User-based search
- [ ] Event search/grep
- [ ] Chart visualizations
- [ ] Export to CSV/Excel
- [ ] Role-based access control
- [ ] Event retention policies
- [ ] Archive old logs
- [ ] Encrypted audit logs
