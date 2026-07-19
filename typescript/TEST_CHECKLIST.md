# ✅ AppGlückspot TypeScript - Test Checklist

## Pre-Launch Verification

### 1️⃣ Environment Setup
- [ ] Backend `.env` created with all required variables
- [ ] Frontend `.env.example` exists
- [ ] Mobile `.env.example` with correct IP address
- [ ] PostgreSQL database created and running
- [ ] npm dependencies installed (`npm install` in all folders)

### 2️⃣ Database
- [ ] PostgreSQL running (`psql -U postgres`)
- [ ] Database `appglueckspot` exists
- [ ] Run migrations: `npm run migration:run`
- [ ] Tables created (check with `\dt` in psql)

### 3️⃣ Backend Tests

#### Start Server
```bash
cd backend
npm run dev
# Should output: 🚀 Server running on http://localhost:3000
```

#### Test Health
```bash
curl http://localhost:3000/health
# Should return: {"status":"ok"}
```

#### Test Auth
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPassword123!"
  }'
# Should return user object with accessToken
```

#### Test Friends API
```bash
curl -X POST http://localhost:3000/api/friends/2/follow \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
# Should return: {"success":true,"message":"Friend added"}
```

#### Test Notifications Preferences
```bash
curl http://localhost:3000/api/notifications/preferences \
  -H "Authorization: Bearer YOUR_TOKEN"
# Should return notification preferences object
```

#### Test Payments OAuth URLs
```bash
curl http://localhost:3000/api/payments/oauth/paypal/auth-url \
  -H "Authorization: Bearer YOUR_TOKEN"
# Should return PayPal auth URL
```

### 4️⃣ Frontend Tests

#### Start Frontend
```bash
cd frontend
npm run dev
# Should output: VITE ➜  local: http://localhost:5173/
```

#### Manual Tests
- [ ] Open `http://localhost:5173`
- [ ] Registration page loads ✅
- [ ] Login works ✅
- [ ] Home page loads ✅
- [ ] Profile page loads ✅
- [ ] Profile has new tabs: **Friends, Notifications, Payments** ✅
- [ ] Can click "Connect PayPal" (redirects to auth URL) ✅
- [ ] Can click "Connect Stripe" (redirects to auth URL) ✅

### 5️⃣ Feature Tests

#### Friends System
- [ ] Add friend via ProfilePage → Friends Tab
- [ ] Get list of friends (`GET /api/friends`)
- [ ] Remove friend (disconnect works)
- [ ] Friend appears in UI with ID

#### Notification Preferences
- [ ] Open ProfilePage → Notifications Tab
- [ ] Toggle all checkboxes (Lottery, Account, Social, etc.)
- [ ] Changes save to backend
- [ ] Preferences persist on reload

#### Payment Methods
- [ ] Open ProfilePage → Payments Tab
- [ ] See PayPal and Stripe cards
- [ ] "Connect PayPal" button visible
- [ ] "Connect Stripe" button visible
- [ ] After connect (sandbox testing), shows "✅ Connected"
- [ ] Can disconnect and reconnect

#### Auto-Approval Logic
- [ ] With connected Payment Method → Withdrawal auto-approved
- [ ] Without connected Payment Method → Withdrawal pending
- [ ] Check withdrawal status changes correctly

### 6️⃣ TypeScript Compilation
```bash
# Backend
cd backend
npm run build
# Should complete without errors

# Frontend
cd frontend
npm run build
# Should create dist/ folder without errors
```

### 7️⃣ Database Integrity

#### Check Entities Created
```sql
-- In psql:
\dt
-- Should show: friends, notification_preferences, wallets, payment_methods, withdrawals, transactions
```

#### Check Migrations
```bash
# In backend folder:
npm run typeorm migration:show
# Should list: 1000_CreateInitialSchema, 1001_AddFriendsAndNotifications
```

### 8️⃣ API Endpoints Verification

All these should work with valid JWT token:

```
✅ POST   /api/auth/register
✅ POST   /api/auth/login
✅ GET    /api/users/me
✅ PATCH  /api/users/profile
✅ POST   /api/users/change-password
✅ GET    /api/friends
✅ POST   /api/friends/:id/follow
✅ DELETE /api/friends/:id/unfollow
✅ GET    /api/notifications/preferences
✅ PATCH  /api/notifications/preferences
✅ GET    /api/payments/payment-methods
✅ GET    /api/payments/oauth/paypal/auth-url
✅ GET    /api/payments/oauth/stripe/auth-url
✅ POST   /api/payments/disconnect/:id
✅ POST   /api/payments/withdrawals
✅ GET    /api/payments/withdrawals
✅ GET    /api/payments/wallet
```

### 9️⃣ Error Handling

Test error scenarios:
- [ ] Invalid token → 401 Unauthorized
- [ ] Missing email on register → validation error
- [ ] Weak password → validation error
- [ ] Withdraw without payment method → error message
- [ ] Add friend that doesn't exist → error

### 🔟 Mobile (Optional)

```bash
cd mobile
npm install
npx expo start

# In Expo terminal, press 'i' or 'a'
```

- [ ] Profile tab loads
- [ ] Can see Payments tab
- [ ] Connect buttons work (opens browser)
- [ ] Friends tab functional
- [ ] Notifications settings toggle

---

## 🐛 Troubleshooting If Tests Fail

### Backend won't start
```bash
# Check Node version
node -v  # Should be 18+

# Check PostgreSQL
psql -U postgres

# Check migrations
npm run typeorm migration:show

# Clear node_modules
rm -rf node_modules package-lock.json
npm install
npm run migration:run
```

### Frontend won't start
```bash
# Check Node version
node -v

# Clear node_modules
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### CORS errors
- Check `FRONTEND_URL` in backend `.env`
- Make sure it matches your frontend URL (http://localhost:5173)

### Database errors
- Verify PostgreSQL is running
- Check connection string in `.env`
- Run migrations: `npm run migration:run`

### API returns 401
- Token expired? Login again
- Token format wrong? Should be `Bearer YOUR_TOKEN`

---

## ✨ All Tests Passed?

Great! You're ready for:
1. **Production Setup** (with real API keys)
2. **Deployment** (Docker, Heroku, AWS, etc.)
3. **CI/CD Pipeline** (GitHub Actions, etc.)

---

**Generated:** 2026-07-17  
**Status:** Ready for Testing ✅
