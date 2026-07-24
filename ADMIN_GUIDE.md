# Admin Guide — Alea

Operational guide for running Alea: where to look, what the numbers mean, and what to watch so the ticket economy stays solvent.

> ⚠️ **There is no admin role.** `AdminController` and `AuditController` are protected by `JwtGuard` only, and the `User` entity has no `isAdmin` or `role` field. Every logged-in user can read the full audit log and call the withdrawal-approval endpoints — the `// Admin only` comments in the controllers are wishful thinking, not enforcement. This must be fixed before the app is public.

---

## Access

The admin view is a page in the web frontend, not in the mobile app:

```
http://localhost:5173/admin
```

It requires a login (any account, see the warning above).

### What the page offers

- **Manage Pots** — prize and payout time of the four pots
- **Audit Logs** — the last 100 events, filterable by event type

---

## Audit Events

Every relevant action is written to `audit_logs` with type, user, details, source and timestamp.

| Event | Written when |
| --- | --- |
| `REGISTER` | an account is created |
| `LOGIN` | a login attempt succeeds or fails |
| `LOGIN_BONUS` | the daily or 7-day streak bonus is credited |
| `TICKET_ADD` | tickets are credited after a rewarded video |
| `STAKE` | tickets are staked on a pot |
| `DRAW` | a pot is settled — includes winner, pot and payout |
| `PASSWORD_CHANGE` | a password is changed from the profile |
| `PASSWORD_RESET` | a password is reset via emailed token |

### Reading them via API

```
GET /api/audit?eventType=DRAW&userId=1&limit=100
```

All three parameters are optional; `limit` defaults to 100.

### Reading them directly

Often faster than the UI:

```bash
docker exec alea-db psql -U postgres -d alea \
  -c "select \"eventType\", \"userId\", details, timestamp from audit_logs order by id desc limit 20;"
```

---

## Withdrawals

The backend endpoints exist and work:

```
GET  /api/admin/withdrawals?status=PENDING
POST /api/admin/withdrawals/:id/approve
POST /api/admin/withdrawals/:id/reject
GET  /api/admin/payments/stats
```

> ⚠️ **The UI for this is a stub.** `AdminPaymentsPage.tsx` has its API calls commented out, renders mock data, and reports success via `alert()` without contacting the backend. It is also not wired into the router in `App.tsx`, so it cannot be reached. Until that is finished, approve withdrawals through the API directly — the page will happily tell you a payout succeeded when nothing happened.

**Fees:** PayPal 2.5 %, Stripe 1.5 %, deducted from the requested amount. No minimum or maximum withdrawal is enforced anywhere in the code; with fees being percentage-based, a request for a few cents is possible and pointless. Adding limits is listed as a to-do in `typescript/PAYOUTS.md`.

---

## Watching the Economy

This is the part that decides whether the app survives contact with real users.

### The break-even CPM

Everything rests on one comparison: what an ad view earns versus what the tickets it mints are worth.

- A ticket represents **€0.0015** of prize money
- A four-step cycle mints **15 tickets** = €0.0225 in liability
- At the conservative CPM of €6 assumed in `config/economy.ts`, four views earn €0.024

The margin is thin: **the break-even CPM is €5.84**. The last measured figure for Germany / Android / rewarded video was $6.46 (Statista, June 2023) ≈ €5.94 — barely above it.

**As soon as real impressions exist, replace the assumed CPM with the measured one from the AdMob dashboard.** If it comes in below €5.84, `TICKET_VALUE_EUR` has to come down with it, or every ticket minted costs more than it earns.

### Outstanding liability

What the app would owe if every ticket in circulation were staked and won:

```bash
docker exec alea-db psql -U postgres -d alea \
  -c "select sum(tickets) as tickets, round(sum(tickets)*0.0015, 2) as eur from users;"
```

Add the tickets already sitting in pots:

```bash
docker exec alea-db psql -U postgres -d alea \
  -c "select id, name, prize as staked_tickets, round(prize*0.0015, 4) as eur, payout from pots order by id;"
```

Compare against actual AdMob revenue for the same period. If liability grows faster than revenue, the constants are wrong.

### Draws

The scheduler runs every minute and settles pots whose payout time has passed. Its log lines are the fastest health check:

```bash
# in the backend log
[DrawScheduler] Pot "Täglich" had no participants — rolled over to …
[DrawScheduler] Pot "Wöchentlich" drawn — winner 1, payout €0.02
```

No lines at all around a payout time means the scheduler is not running — usually a second backend instance that lost the race for port 3000 while the first one keeps working silently.

To test a draw without waiting, move a payout time into the past:

```bash
docker exec alea-db psql -U postgres -d alea \
  -c "UPDATE pots SET payout = NOW() - INTERVAL '2 minutes' WHERE id = 1;"
```

The next tick settles it, at most 60 seconds later.

---

## Routine Checks

| Interval | What | Why |
| --- | --- | --- |
| Daily | Draw log lines for all four pots | a silent scheduler is invisible in the UI |
| Daily | Pending withdrawals | they wait for manual approval |
| Weekly | AdMob CPM against €5.84 | the whole model hangs on this |
| Weekly | Ticket liability against revenue | early warning before the pots outgrow the income |
| Per release | `ticket.rules.spec.ts` | fails if the economy constants drift out of balance |

---

## Known Gaps

1. **No admin role** — every authenticated user reaches the admin endpoints.
2. **Withdrawal UI is a stub** — approvals only work through the API.
3. **No withdrawal limits** — neither minimum nor maximum is enforced.
4. **No automated coverage** for the scheduler or the payment flows; both are verified manually.
