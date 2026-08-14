# Admin Guide — Onnaro

Operational guide for running Onnaro: where to look, what the numbers mean, and what to watch so the ticket economy stays solvent.

---

## Access

The admin views are pages in the web frontend, not in the mobile app:

```
http://localhost:5173/admin            pots and audit log
http://localhost:5173/admin/payments   withdrawal approvals
```

Both require an account flagged as administrator. `AdminGuard` authenticates the token and then reads `isAdmin` from the database on every request — not from the token, so withdrawing the right takes effect immediately instead of when the 24-hour token expires. Deactivated accounts are refused even when flagged.

Without the flag the API answers `403 Administrator access required`; ordinary endpoints keep working normally.

### Granting administrator rights

Deliberately only possible directly in the database — no API route sets this flag, so a compromised registration or profile endpoint can never mint an administrator:

```bash
docker exec onnaro-db psql -U postgres -d onnaro \
  -c "UPDATE users SET \"isAdmin\" = true WHERE email = 'you@example.com';"
```

Revoking works the same way with `false` and applies to the next request.

### What the pages offer

- **`/admin`** — prize and payout time of the four pots, plus the last 100 audit events with an event-type filter
- **`/admin/payments`** — pending withdrawals with approve and reject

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
docker exec onnaro-db psql -U postgres -d onnaro \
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

The page at `/admin/payments` drives them. It refreshes the list only after the backend confirms an approval, so a failure shows as an error rather than a false success.

**Minimum: €5**, enforced in `requestWithdrawal` and configurable through `MIN_WITHDRAWAL_EUR`. The reasoning sits in `config/economy.ts`: our cut is a percentage, the provider's is a fixed amount per transfer, so anything much smaller costs more than it collects. Even at €5 the 2.5 % PayPal fee of €0.125 stays below their fixed fee — the limit bounds the loss, it does not remove it.

**No maximum is enforced.** Worth adding before real money moves: a cap limits the damage if a bug ever credits tickets it should not have.

**Fees:** PayPal 2.5 %, Stripe 1.5 %, deducted from the requested amount.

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
docker exec onnaro-db psql -U postgres -d onnaro \
  -c "select sum(tickets) as tickets, round(sum(tickets)*0.0015, 2) as eur from users;"
```

Add the tickets already sitting in pots:

```bash
docker exec onnaro-db psql -U postgres -d onnaro \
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
docker exec onnaro-db psql -U postgres -d onnaro \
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

1. **No maximum withdrawal** — the minimum is enforced, an upper bound is not.
2. **No automated coverage** for the scheduler, the admin guard or the payment flows; all are verified manually.
3. **Payout providers are not connected for real money** — PayPal and Stripe run against test credentials.
