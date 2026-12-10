# 🎲 Onnaro — Lottery Gaming Platform

**Vision:** Menschen eine Chance auf Glück geben, OHNE in Sucht oder finanzielle Risiken zu führen.

Onnaro is an ad-funded lottery. Users earn tickets by watching rewarded video ads and by logging in — tickets are never sold, and no user ever pays. They stake those tickets on four pots (daily, weekly, monthly, yearly), and a scheduler draws a winner as soon as a pot's payout time passes. Rewarded video is the only revenue, so prize money is capped by ad revenue by construction.

Stack: NestJS + TypeORM + PostgreSQL, React with Vite on the web, React Native via Expo on mobile.

---

## Two Versions

| Folder | Version | Stack |
| --- | --- | --- |
| [`typescript/`](typescript) | current app (web + mobile) | NestJS, TypeORM, PostgreSQL, React (Vite), React Native (Expo) |
| [`csharp-wpf/`](csharp-wpf) | first version, desktop school project | C# / .NET, WPF, three-tier (Core / Data / UI), EF Core + SQLite, BCrypt |

The project started as a WPF desktop app and was then rebuilt as a full-stack TypeScript app for web and mobile.

---

## Quick Start

```bash
cd typescript
cp .env.example .env               # DB credentials, JWT secret
npm install
docker compose up -d postgres      # PostgreSQL on 5432
npm run dev                        # backend :3000, frontend :5173
```

The schema is created automatically outside production, so a fresh database needs no migration step.

Mobile:

```bash
cd typescript/mobile
npm install
npm run android                    # native dev build — required for ads
```

Rewarded ads need a native build; Expo Go has no AdMob module. Details in `typescript/mobile/MOBILE_SETUP.md`.

---

## Repository Layout

```
typescript/
├── backend/     NestJS REST API, routes under /api
├── frontend/    React web client
├── mobile/      Expo app (expo-router; tabs: home, stake, winners, profile)
└── *.md         setup, deployment, payout documentation
```

---

## The Ticket Economy

Worth understanding before changing anything:

- **Watching an ad** pays on a repeating cycle: 1 → 2 → 4 → 8 tickets, then it starts over. There is no daily cap.
- **Logging in** gives 1 ticket per day, plus 2 after seven consecutive days.
- **A ticket represents €0.0015** of prize money.

Those numbers are not independent. Four cycle steps mint 15 tickets against 16 tickets' worth of ad revenue at a conservative €6 CPM, so the cycle finances itself however often it repeats — which is why no daily cap is needed. A fifth step would mint 31 against 20 and break that. The full derivation, including the thin margin against the measured German CPM, is documented in `typescript/backend/src/config/economy.ts`; `ticket.rules.spec.ts` fails if the constants drift out of balance.

---

## Features

- Registration and login with bcrypt hashing, JWT sessions, email-based password reset
- Ticket earning through rewarded video and login streaks
- Staking on four pot runtimes with live countdowns
- Weighted draw — a stake of *n* tickets counts as *n* entries — executed by a per-minute scheduler
- Winner history, referrals, friends
- Payouts via PayPal and Stripe
- Audit log covering every relevant event, with an admin view

---

## Testing

```bash
cd typescript/backend && npm test      # 12 tests, jest
cd typescript/frontend && npm test     # vitest
```

Two suites need dev dependencies that are not installed: `auth.integration.spec.ts` requires `supertest`, the frontend run requires `jsdom`. The draw scheduler, the payment flows and the mobile app have no automated coverage and are verified manually.

---

## Documentation

| Document | Contents |
| --- | --- |
| `typescript/SETUP.md` | local setup, step by step |
| `typescript/QUICKSTART.md` | shortest path to a running system |
| `typescript/PAYOUTS.md` | payment and withdrawal flows |
| `typescript/DEPLOYMENT.md` | production deployment |
| `typescript/mobile/MOBILE_SETUP.md` | mobile app, dev build, AdMob |
| `CHANGELOG.md` | version history |

`USER_GUIDE.md` covers the app from a player's side, `ADMIN_GUIDE.md` the operational side — audit events, withdrawals, and the CPM the whole model hangs on.

---

## Status

Pre-release. AdMob runs on Google's official test IDs, no production domain is registered, and the app has not been published. The Android package `com.onnaro.android` is fixed from the first Play Store upload onwards and must match the package registered at AdMob.

---

## License

© 2026 Marco Ploß. All rights reserved. The code is public for viewing only and may not be reused, see [LICENSE](LICENSE).
