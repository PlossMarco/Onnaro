# User Guide - AppGlückspot

Welcome to AppGlückspot! This guide walks you through using the app to earn tickets and participate in lottery drawings.

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [Earning Tickets](#earning-tickets)
3. [Placing Stakes](#placing-stakes)
4. [Checking Draws & Winners](#checking-draws--winners)
5. [Account Management](#account-management)
6. [Tips & Strategies](#tips--strategies)
7. [FAQ](#faq)

---

## Getting Started

### 1. Launch the App

Run the application:
```bash
dotnet run --project AppGlückspot.UI/AppGlueckspot.UI.csproj
```

You'll see the **LoginPage** with two options: Register or Login

### 2. Create an Account (Register)

1. Click **"📝 Register"** tab
2. Fill in:
   - **Username**: 3-50 characters (e.g., "john_doe")
   - **Email**: Valid email address (e.g., "john@example.com")
   - **Password**: Must contain:
     - At least 8 characters
     - Uppercase letter (A-Z)
     - Lowercase letter (a-z)
     - Digit (0-9)
     - Special character (!@#$%^&*)
   
   **Example**: `MyPassword123!`

3. Click **"Register"**
4. If successful: "Account created! Please login"
5. Enter same username/email and password to login

### 3. Login

**Two ways to login**:
- **Username**: "john_doe"
- **Email**: "john@example.com"

Both work! Just enter your password.

**First Login Bonus**: You get **+1 free ticket** for logging in! 🎁

---

## Earning Tickets

### Method 1: Daily Login Bonus

**What**: Free ticket for logging in
**When**: Once per day (resets at midnight)
**How Much**: 1 ticket per day

**Bonus**: Login **7 days in a row** = Get **2 bonus tickets** + your streak resets! 🎉

**Example 7-Day Streak**:
```
Day 1: Login → +1 ticket (streak: 1/7)
Day 2: Login → +1 ticket (streak: 2/7)
Day 3: Login → +1 ticket (streak: 3/7)
...
Day 7: Login → +2 tickets (7-day bonus!) + streak resets to 1/7
```

### Method 2: Watch Ads

**What**: Click "Watch Ad & Earn Tickets" button on HomePage
**When**: Anytime, multiple times per day
**How Much**: Exponential rewards!

```
1st video: 1 ticket
2nd video: 2 tickets
3rd video: 4 tickets
4th video: 8 tickets
5th video: 16 tickets
6th video: Resets to 1 ticket (next day)
```

**Daily Max from Ads**: 1 + 2 + 4 + 8 + 16 = **31 tickets/day** (if you watch all 5)

### Maximum Weekly Tickets

```
Logins: 7 days × 1 ticket = 7 tickets
+ 1 × 7-day bonus = 1 ticket
+ Ads: 7 days × 31 tickets = 217 tickets

Total: ~225 tickets/week (if you're dedicated!)
```

---

## Placing Stakes

### What is a Stake?

A **stake** is a bet. You wager your tickets on a lottery pot to enter the draw.

### The 4 Pots

On **HomePage**, you see 4 pot cards:

| Pot | Frequency | Draw Time | Max Prize |
|-----|-----------|-----------|-----------|
| ⚡ Daily | Every day | 12:00 PM | Varies |
| 📅 Weekly | Every Friday | 12:00 PM | Varies |
| 📆 Monthly | Last day of month | 12:00 PM | Varies |
| 🎊 Yearly | December 1st | 12:00 PM | Varies |

Each pot shows:
- **Pot Name** (e.g., "DAILY POT")
- **Current Prize** (€ amount, grows as people stake)
- **Countdown** (HH:MM:SS until draw)

### How to Place a Stake

1. **Click on a pot card** (any of the 4)
2. **StakePage** opens showing:
   - Pot details
   - Your ticket balance
   - Countdown to draw
3. **Select stake amount**: 1-5 tickets
   - Click arrows or enter number
   - **Note**: You'll lose these tickets immediately!
4. **Click "Place Stake"**
5. **Confirmation**: You're now entered in the draw!

### Important: You Can Only Stake Once Per Pot

- If you already have a stake on Daily, you can't add another
- You can stake on **different pots** though:
  - Stake 3 on Daily
  - Stake 5 on Weekly
  - Both are active simultaneously

### Risk vs. Reward

**Higher stakes = Higher win probability**

Example with 3 players on Daily:
```
Alice stakes 5 tickets → 50% chance to win
Bob stakes 3 tickets → 30% chance to win
Carol stakes 2 tickets → 20% chance to win
```

---

## Checking Draws & Winners

### View Recent Winners

1. Navigate to **"🏆 Winners"** page (nav bar)
2. See the last 5 draws with:
   - Winner username
   - Payout (€ amount they won)
   - Draw date & time

### AutoDraw: How Draws Happen

**Automatic**: Draws execute when the countdown hits zero:
- **Daily**: Every day at 12:00 PM
- **Weekly**: Every Friday at 12:00 PM
- **Monthly**: Last day of month at 12:00 PM
- **Yearly**: December 1st at 12:00 PM

**Note**: The app must be running for the countdown to work. If you close the app, draws still happen in the background (times are saved in database).

### Check Your Stakes

**"🎟 Tickets"** page shows:
- All your active stakes
- Which pot each stake is on
- How many tickets you wagered
- Countdown to that draw

---

## Account Management

### My Profile

**"👤 Profile"** page shows:
- Your username
- Your email
- Current ticket balance
- Account status

### Change Password

1. Go to **"👤 Profile"**
2. Click **"Change Password"**
3. Enter:
   - Old password (to confirm it's you)
   - New password (must meet security rules)
   - Confirm new password
4. Click **"Change"**
5. Password is updated immediately

### Password Reset (Forgot Password)

If you forgot your password:
1. On LoginPage, click **"Forgot Password?"**
2. Enter your email
3. Click **"Send Reset Link"**
4. Check your email for reset code (in real app, would be email link)
5. Enter reset code + new password
6. Click **"Reset"**
7. Use new password to login

### Logout

1. Go to **"👤 Profile"**
2. Click **"Logout"**
3. Returns to LoginPage
4. Your session file is deleted (next app launch shows LoginPage)

---

## Tips & Strategies

### 1. Maximize Daily Logins

**Why**: 7-day streak = 2 bonus tickets (almost 3x normal!)

**Strategy**: 
- Log in at least once every day
- Even a quick login counts
- Missing one day resets counter to 1

### 2. Watch All 5 Daily Videos

**Why**: Exponential growth (1 + 2 + 4 + 8 + 16 = 31 tickets)

**Strategy**:
- Watch all 5 videos daily if possible
- Each video takes ~5 seconds (in real app, actual ads)
- That's 31 free tickets!

### 3. Stake Smart

**Conservative**: Stake 1-2 tickets on Daily (low risk, practice)
**Aggressive**: Stake 3-4 on Daily + Weekly (spread bets, win more if lucky)
**Risky**: Stake 5 on Yearly (huge jackpot potential, but only draws once/year)

### 4. Track the Countdowns

**Watch the timers**:
- Daily draws often (good for testing luck)
- Weekly draws are bigger pots (higher stakes)
- Monthly/Yearly are long-term bets (save up tickets)

### 5. Combine Multiple Pots

You can have active stakes on **all 4 pots simultaneously**:
```
Daily:   2 tickets → draw in 2 hours
Weekly:  3 tickets → draw in 3 days
Monthly: 4 tickets → draw in 13 days
Yearly:  5 tickets → draw in 166 days
```

Each draws independently. Max winning potential!

---

## FAQ

### Q: Can I get my tickets back after placing a stake?

**A**: No. Once you place a stake, those tickets are committed. If you win the draw, you get the pot prize (€). If you lose, those tickets are gone (but you can earn more!).

### Q: What if I login multiple times on the same day?

**A**: The bonus is **once per day only**. First login = +1 ticket. Subsequent logins that day = no bonus. Bonus resets tomorrow.

### Q: Do I lose my streak if I forget to login once?

**A**: Yes. If you log in Days 1-5, skip Day 6, then log in Day 7:
- Day 6 break resets counter to 0
- Day 7 login = restart at 1/7
- You have to start the streak over

**Tip**: Set a daily alarm to remind you to login!

### Q: Can I stake on the same pot twice?

**A**: No. Each user can have **only one stake per pot**. If you want to increase your bet, you'd need to:
1. Remove current stake (if supported in future)
2. Place new stake with higher amount

For now, choose carefully!

### Q: What happens if I close the app before a draw?

**A**: No problem! Your stakes stay active. When the draw time arrives:
- Draw happens automatically (in database)
- If you win, your prize is credited when you next login
- If you lose, you just lost the tickets (they're gone from your balance)

### Q: How do I know if I won?

**A**: Check **"🏆 Winners"** page. Your name appears if you won a recent draw. You can also see your **updated ticket balance** (increased by prize amount).

### Q: Is my password safe?

**A**: Yes! Passwords are hashed with **BCrypt** (military-grade encryption). App developers can never see your plaintext password—not even us!

### Q: What's the difference between Tickets and Prize?

**A**: 
- **Tickets**: Your personal currency. You earn these by login/ads. Use them to stake (place bets).
- **Prize**: Money in a pot. When you stake 3 tickets on Daily, you add 3 to the pot's prize. If you win, you get the total pot prize (€).

### Q: Can I transfer tickets to other players?

**A**: Not currently. Each account is independent. Tickets only accumulate in your account.

### Q: What if there's a bug or crash?

**A**: 
- Crashes: Data is still saved to database. Next launch restores your exact state.
- Bugs: Contact support or check the GitHub issues.

### Q: Is there a real money system?

**A**: Not yet. This is the desktop beta. Future mobile version might include:
- Real cash payouts
- Real ads (earning real money)
- Bank integration

For now, "prizes" are fictional (stored in database).

### Q: Can I delete my account?

**A**: Not in current version. Your account stays active even if unused. If needed, contact support for deletion.

### Q: How many tickets can I hold?

**A**: Technically unlimited. But practically:
- ~17 tickets/day (max earning)
- ~225 tickets/week
- Even dedicated players reach ~1000-2000 tickets

No hard limit. Spend them on stakes!

### Q: What's the Admin Dashboard for?

**A**: Advanced feature for app developers/admins. See **ADMIN_GUIDE.md** for details. Regular users don't need it.

---

## Support

For issues or questions:
1. Check this guide again
2. Review **README.md** for technical details
3. Contact app support
4. Check GitHub issues

**Enjoy playing, and good luck! 🍀**
