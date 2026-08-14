# 💳 Payment & Payout System

**Dual Payment System: PayPal + Stripe**

Users can choose how they want to withdraw their winnings!

---

## 🎯 Flow

```
User Wins → Balance Added
    ↓
User Requests Withdrawal
    ↓
    ┌─────────────────────────┐
    │ Choose Payment Method   │
    ├─────────────────────────┤
    │ ✓ PayPal                │
    │ ✓ Stripe (Bank)         │
    └─────────────────────────┘
    ↓
Admin Approves Withdrawal
    ↓
Money Transfers to User
    ↓
✅ Completion Email
```

---

## 📊 Database Schema

### Wallet (Per User)
```
- userId (PK)
- balance (Available for withdrawal)
- pending (In processing)
- withdrawn (Lifetime total)
```

### PaymentMethod (User can have multiple)
```
- id (PK)
- userId (FK)
- type (PAYPAL | STRIPE)
- identifier (Email for PayPal, Account ID for Stripe)
- displayName (john@example.com or Savings *1234)
- isDefault (One per user)
- feePercentage (2.5% PayPal, 1.5% Stripe)
- status (ACTIVE, INACTIVE, VERIFICATION_PENDING)
- verifiedAt (When provider verified)
```

### Withdrawal (Each request)
```
- id (PK)
- userId (FK)
- paymentMethodId (FK)
- amount (Total requested)
- feePercentage (Applied fee)
- feeAmount (Fee in €)
- netAmount (amount - fee)
- status (PENDING → APPROVED → PROCESSING → COMPLETED)
- paymentType (PAYPAL | STRIPE)
- stripeTransferId (Stripe reference)
- paypalTransactionId (PayPal reference)
- requestedAt, approvedAt, processedAt, completedAt
```

### Transaction (Full history)
```
- id (PK)
- userId (FK)
- type (DRAW_WIN | WITHDRAWAL | WITHDRAWAL_FEE | LOGIN_BONUS)
- amount (Can be negative)
- balanceBefore, balanceAfter
- createdAt
```

---

## 🔧 Setup

### Environment Variables

```bash
# PayPal
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_client_secret
PAYPAL_SANDBOX=true  # Set to false for production

# Stripe
STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...

# Stripe Connect (for payouts)
STRIPE_CONNECT_ENABLED=true
```

---

## 💰 Fee Structure

| Payment Method | Fee | Settlement Time |
|---|---|---|
| **PayPal** | 2.5% | 1-3 days |
| **Stripe** | 1.5% | 1-2 days |

Example:
- User wins €100
- Chooses PayPal
- Fee: €2.50 (2.5%)
- Receives: €97.50

---

## 🔄 Withdrawal Process

### 1️⃣ User Adds Payment Method

**Endpoint:** `POST /api/payments/payment-methods`

```json
{
  "type": "PAYPAL",  // or "STRIPE"
  "identifier": "john@example.com",  // Email for PayPal or Bank Account Token for Stripe
  "displayName": "john@example.com"
}
```

**Response:**
```json
{
  "id": 42,
  "type": "PAYPAL",
  "status": "ACTIVE",
  "displayName": "john@example.com",
  "isDefault": true,
  "feePercentage": 2.5,
  "verifiedAt": "2026-01-15T10:30:00Z"
}
```

### 2️⃣ User Requests Withdrawal

**Endpoint:** `POST /api/payments/withdrawals`

```json
{
  "amount": 100.00,
  "paymentMethodId": 42
}
```

**Response:**
```json
{
  "id": 1001,
  "amount": 100.00,
  "feeAmount": 2.50,
  "netAmount": 97.50,
  "status": "PENDING",
  "paymentType": "PAYPAL",
  "requestedAt": "2026-01-15T11:00:00Z"
}
```

### 3️⃣ Admin Approves Withdrawal

**Endpoint:** `POST /api/admin/withdrawals/1001/approve`

- Status changes to APPROVED
- System initiates payment transfer
- Status changes to PROCESSING

### 4️⃣ Payment Transfer

**PayPal:**
- Call PayPal Payout API
- Send money to user's email
- Settlement in 1-3 days

**Stripe:**
- Create Stripe transfer to connected bank account
- Settlement in 1-2 days

### 5️⃣ Completion

- Status changes to COMPLETED
- User receives confirmation email
- Balance updated

---

## 🛠️ API Endpoints

### Wallet Management

```
GET /api/payments/wallet
→ { balance, pending, withdrawn }

GET /api/payments/transactions?limit=50
→ Transaction history with types (DRAW_WIN, WITHDRAWAL, etc.)
```

### Payment Methods

```
GET /api/payments/payment-methods
→ List all user's payment methods

POST /api/payments/payment-methods
→ Add new payment method (verify with provider)

DELETE /api/payments/payment-methods/:id
→ Remove payment method
```

### Withdrawals

```
POST /api/payments/withdrawals
{ amount, paymentMethodId }
→ Request withdrawal (PENDING status)

GET /api/payments/withdrawals
→ List user's withdrawal requests

GET /api/payments/withdrawals/:id
→ Get withdrawal details
```

### Admin Panel

```
GET /api/admin/withdrawals?status=PENDING
→ List pending withdrawals for approval

POST /api/admin/withdrawals/:id/approve
→ Approve and process withdrawal

POST /api/admin/withdrawals/:id/reject
→ Reject withdrawal (refund balance)

GET /api/admin/payments/stats
→ Stats (total withdrawn, pending, failed, etc.)
```

---

## 🔒 Security

✅ **Sensitive Data**
- Bank account tokens encrypted
- PayPal emails encrypted
- Never store raw credentials

✅ **Compliance**
- Fee transparency (shown before withdrawal)
- Transaction history audit trail
- KYC ready (can add verification)

✅ **Fraud Prevention**
- Verification on payment method addition
- Admin approval required
- Transaction limits (optional)
- Duplicate withdrawal prevention

✅ **Error Handling**
- Failed transfers logged
- Automatic retry logic
- Email notification on failure
- Refund to balance if transfer fails

---

## 📧 Email Notifications

**Withdrawal Requested**
```
Hi John,

Your withdrawal request has been received:
- Amount: €100.00
- Method: PayPal (john@example.com)
- Fee: €2.50 (2.5%)
- You'll receive: €97.50

Your request is now pending admin approval.
```

**Withdrawal Approved**
```
Hi John,

Your withdrawal has been approved!
€97.50 is being transferred to your PayPal account.

Payment will arrive in 1-3 business days.
Tracking ID: PP_12345678
```

**Withdrawal Completed**
```
Hi John,

€97.50 has been successfully transferred!

It should appear in your PayPal account within 1-3 business days.
Thank you for playing Onnaro! 🎰
```

**Withdrawal Failed**
```
Hi John,

Unfortunately, your withdrawal to PayPal failed.

Reason: PayPal account limit exceeded

We've refunded €100.00 to your balance.
Please try with a different payment method or contact support.
```

---

## 🧪 Testing Payouts

### Local/Development

```bash
# Use PayPal Sandbox
PAYPAL_SANDBOX=true

# Use Stripe Test Keys
STRIPE_SECRET_KEY=sk_test_...

# Test payment methods
PayPal: test-user@sandbox.paypal.com
Stripe: iban_AT611904300234573201 (test IBAN)
```

### Test Scenarios

1. **Successful Withdrawal**
   - Add payment method
   - Request €50
   - Admin approves
   - Check email for completion

2. **Failed Transfer**
   - Set invalid account
   - Admin approves
   - System retries
   - Balance refunded

3. **Multiple Withdrawals**
   - Multiple requests from same user
   - All processed independently
   - History tracked

---

## 📊 Admin Dashboard

See all withdrawals:
```
GET /api/admin/withdrawals?status=PENDING
GET /api/admin/withdrawals?status=COMPLETED
GET /api/admin/withdrawals?status=FAILED
```

Approve batch:
```
POST /api/admin/withdrawals/batch-approve
{ ids: [1001, 1002, 1003] }
```

View statistics:
```
GET /api/admin/payments/stats
→ {
    totalWithdrawn: 5000.00,
    pendingAmount: 1200.00,
    totalFees: 95.00,
    averageFee: 2.1%,
    successRate: 98.5%
  }
```

---

## ⚠️ Important Notes

1. **Admin Approval Required**
   - Every withdrawal needs manual admin review
   - Prevents fraud & money laundering
   - Can be automated later with higher limits

2. **Fee Transparency**
   - Always show fee BEFORE withdrawal
   - Email confirmation shows exact amount

3. **Settlement Time**
   - PayPal: 1-3 days
   - Stripe: 1-2 days
   - Keep users informed

4. **Minimum/Maximum**
   - Minimum is €5, enforced in `requestWithdrawal` via `MIN_WITHDRAWAL_EUR`
     (see `config/economy.ts` for why: the providers charge a fixed fee per
     transfer, ours is a percentage)
   - No maximum yet — worth adding as a blast radius limit

5. **Compliance**
   - Save all transaction records
   - Ready for tax reporting
   - KYC/AML can be added

---

## 🚀 Next Steps

When ready to go production:

1. **Get API Keys**
   - PayPal: Create business account
   - Stripe: Set up Connect for payouts

2. **Update Environment**
   - Set production keys
   - Change PAYPAL_SANDBOX=false

3. **Test with Real Accounts**
   - Small amount first
   - Verify settlement
   - Check email flow

4. **Enable Features**
   - Auto-approval for small amounts
   - Multiple withdrawal methods
   - Regular settlement (daily/weekly)

5. **Monitor**
   - Track failed transfers
   - Monitor fee rates
   - Audit for compliance

---

**Payment system is ready to deploy! 💳**
