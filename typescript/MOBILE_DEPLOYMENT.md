# 📱 AppGlückspot Mobile - Google Play Store & App Store Deployment

Complete step-by-step guide to deploy React Native mobile app to production.

---

## 📋 Pre-Deployment Checklist

- [ ] Backend deployed and API responding (see DEPLOYMENT_GUIDE.md)
- [ ] Mobile app builds without errors
- [ ] App tested on Android emulator and real device
- [ ] Google Play Developer Account created ($25 one-time)
- [ ] Apple Developer Account created ($99/year, if deploying to iOS)
- [ ] App signing certificates generated
- [ ] Privacy policy & terms of service ready
- [ ] App screenshots captured (minimum 2, max 8 per orientation)
- [ ] App description, icon, and preview video prepared

---

## 🎯 PHASE 1: Backend Setup (Prerequisite)

Before deploying mobile, ensure backend is live:

```bash
# Backend should be running on production URL
BACKEND_URL=https://api.your-domain.com

# Test backend is accessible
curl $BACKEND_URL/health
# Expected: {"status":"ok"}
```

**If backend not deployed yet:**
1. Follow DEPLOYMENT_GUIDE.md first (PHASE 1-4)
2. Get production API URL
3. Return here

---

## 🏗️ PHASE 2: Build Configuration

### 2.1 Update Backend URL in Mobile App

Edit `typescript/mobile/.env` (or `.env.production`):

```env
# Production API endpoint
API_URL=https://api.your-domain.com

# Environment
NODE_ENV=production
DEBUG=false
```

Or update in `app.json`:

```json
{
  "expo": {
    "name": "AppGlückspot",
    "slug": "appglueckspot",
    "version": "1.0.0",
    "extra": {
      "apiUrl": "https://api.your-domain.com"
    }
  }
}
```

### 2.2 Verify Mobile App Builds Locally

```bash
cd typescript/mobile

# Install dependencies
npm install
expo install

# Test on Android emulator
expo run:android

# Test on iOS simulator (Mac only)
expo run:ios

# Manual testing flow:
# 1. Register account
# 2. Login
# 3. Navigate to stake page
# 4. Purchase tickets
# 5. Check profile
# 6. Verify no API errors in console
```

---

## 🤖 PHASE 3: Android Deployment (Google Play Store)

### 3.1 Create Google Play Developer Account

1. Go to https://play.google.com/console
2. Sign in with Google account
3. Pay $25 one-time fee
4. Fill in developer profile (company name, email, phone)
5. Accept Google Play Developer Distribution Agreement

**Takes ~10 minutes. You'll receive confirmation email.**

### 3.2 Generate Android Signing Key

```bash
cd typescript/mobile

# Generate keystore file (do this ONCE, keep it safe!)
keytool -genkey -v -keystore appglueckspot-key.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias appglueckspot

# When prompted:
# - Key password: <CREATE_STRONG_PASSWORD>
# - Keystore password: <CREATE_STRONG_PASSWORD> (same or different)
# - First and last name: Your Name
# - Organization: Your Company
# - City: Your City
# - State: Your State
# - Country: US
# - Confirm: yes

# Output: appglueckspot-key.keystore (BACKUP THIS FILE!)
```

**🔐 IMPORTANT:**
- Save `appglueckspot-key.keystore` in secure location (not in git!)
- Save passwords in password manager
- If lost, you **cannot re-upload to Play Store** without creating new app listing
- Need this file for every update

### 3.3 Build Android APK

```bash
cd typescript/mobile

# Build APK (unsigned)
# Option A: Using Expo (simplest)
eas build --platform android

# Option B: Using React Native CLI
cd android
./gradlew assembleRelease

# Sign APK
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 \
  -keystore appglueckspot-key.keystore \
  app-release-unsigned.apk appglueckspot

# Verify signature
jarsigner -verify -verbose app-release.apk

# Output: app-release.apk (ready for Play Store)
```

### 3.4 Create App Listing on Google Play Console

1. **Sign in to Google Play Console**
   - https://play.google.com/console

2. **Create new app:**
   - Click "Create app"
   - App name: "AppGlückspot"
   - Default language: English
   - App type: Games → Casual
   - Free vs. paid: Free
   - Click "Create"

3. **Fill app details:**
   - Short description (80 chars): "Daily lottery drawings with real payouts!"
   - Full description (4000 chars):
     ```
     AppGlückspot is a fun, interactive lottery game where you can:
     - Purchase tickets daily/weekly/monthly/yearly
     - Win real money rewards
     - Track your wins in history
     - Compete with other players
     - Login daily for bonus tickets
     
     Features:
     ✓ Secure authentication
     ✓ Multiple draw frequencies
     ✓ Real-time countdown timers
     ✓ Admin dashboard
     ✓ Push notifications
     ```

4. **Upload app icon:**
   - Minimum: 512x512 PNG
   - Upload to "Icon" field

5. **Add screenshots (minimum 2, max 8):**
   - Dimension: 1080x1920 (9:16 aspect ratio)
   - Show: Login screen, main dashboard, stake page, winners page
   - Add text: "Place your bets!", "Check your wins!", etc.

6. **Add app preview video (optional but recommended):**
   - 30 seconds max
   - Show: App opening, registration, placing stake, draw result

7. **Privacy policy:**
   - Create privacy policy at https://www.iubenda.com/en/
   - Add URL: "https://your-domain.com/privacy"
   - Or use template:
     ```
     # Privacy Policy
     
     ## Information We Collect
     - Name, email, password (bcrypt hashed)
     - Lottery participation history
     - Payment information (via Stripe/PayPal)
     
     ## How We Use Data
     - To process lottery entries
     - To manage user accounts
     - To send notifications
     
     ## Data Security
     - All passwords hashed with BCrypt
     - HTTPS encryption for all traffic
     - No data sold to third parties
     ```

8. **Target audience:**
   - Age rating: 18+ (gambling)
   - Content rating questionnaire: Complete honestly

### 3.5 Upload APK to Google Play Console

1. Go to **Release** → **Production**
2. Click **Create new release**
3. Upload `app-release.apk` (from step 3.3)
4. Set version code: `1`
5. Set version name: `1.0.0`
6. Add release notes:
   ```
   First public release!
   
   - Full lottery system
   - Real-time draws
   - Admin dashboard
   - Secure payments
   ```
7. Click **Save and next**
8. Review all details
9. Click **Review release**
10. Click **Start rollout to production**

### 3.6 Review & Approval

Google will review your app (usually 24-48 hours):

**Common rejection reasons:**
- ❌ Gambling without proper licenses
- ❌ Unclear monetization
- ❌ Bad privacy policy
- ❌ Crashing on startup

**To pass review:**
1. Be clear: "Lottery game with real money stakes"
2. Comply with gambling laws in target countries
3. Have clear privacy policy
4. Test thoroughly before upload

**Approval timeline:**
- ~2 hours: Initial automated scan
- ~24 hours: Human review
- Email when approved or rejected

**If rejected:** Fix issue, re-upload, repeat.

### 3.7 Post-Launch Monitoring

```bash
# Monitor app analytics on Play Console
# - Installations
# - Crashes
# - Ratings
# - User feedback

# Check Play Console dashboard daily for first week
# Update app if critical bugs found (via new release)
```

---

## 🍎 PHASE 4: iOS Deployment (App Store) - Optional

**Prerequisites:**
- Mac computer (required for iOS builds)
- Apple Developer Account ($99/year)
- Xcode installed (`xcode-select --install`)

### 4.1 Create Apple Developer Account

1. Go to https://developer.apple.com
2. Sign in with Apple ID
3. Enroll in Apple Developer Program ($99/year)
4. Wait for approval (usually instant)

### 4.2 Create App ID & Signing Certificates

```bash
# Using Xcode (easier for beginners)
open -a Xcode

# Or via command line:
# In Xcode: Preferences → Accounts → Manage Certificates
# - Create iOS Development Certificate
# - Create iOS Distribution Certificate (for App Store)
```

### 4.3 Build iOS App

```bash
cd typescript/mobile

# Option A: Using Expo EAS (recommended)
eas build --platform ios

# Option B: Using React Native CLI
cd ios
pod install
cd ..
npx react-native run-ios --configuration Release

# Output: AppGlückspot.ipa (ready for App Store)
```

### 4.4 Upload to App Store Connect

```bash
# Using Transporter (Apple's upload tool)
# Download: https://apps.apple.com/app/transporter/id1450874784

# Or via command line:
xcrun altool --upload-app -f AppGlückspot.ipa \
  -t ios -u your-apple-id@example.com \
  -p your-app-specific-password
```

### 4.5 Setup on App Store Connect

1. Go to https://appstoreconnect.apple.com
2. Click "My Apps"
3. Click "+"  → "New App"
4. Fill in:
   - Platform: iOS
   - Name: AppGlückspot
   - Bundle ID: com.appglueckspot
   - SKU: appglueckspot-001
   - User access: Full access

5. Fill in app information (same as Google Play)
6. Add screenshots (same as Android)
7. Set pricing (free)
8. Submit for review

**App Store review is stricter:**
- Gambling apps need proper licensing
- May take 24-48 hours
- Common rejections: unclear monetization, missing privacy policy

---

## 📊 PHASE 5: Post-Launch Monitoring

### 5.1 Monitor User Feedback

**Google Play Console:**
```
Dashboard → Ratings & reviews
- Monitor 1-star reviews for crash reports
- Respond to user feedback within 24 hours
```

**App Store Connect:**
```
App Analytics → Ratings
- Check reviews for common issues
- Monitor crash logs
```

### 5.2 Monitor Crashes

```bash
# Google Play Console: Crashes & ANRs
# App Store Connect: Crashes

# If high crash rate (>5%):
1. Check backend logs (DEPLOYMENT_GUIDE.md Phase 5.3)
2. Identify most common crash
3. Deploy fix to backend (if backend issue)
4. Build new APK/IPA
5. Upload as new release
```

### 5.3 Monitor Installation & Retention

```
Track:
- Total installs
- Daily active users (DAU)
- 7-day retention
- Crash-free sessions

Goals:
- >1000 installs in first month
- >50% 7-day retention
- <2% crash rate
```

---

## 🔄 PHASE 6: Updates & Maintenance

### 6.1 Version Numbering

Use semantic versioning: `MAJOR.MINOR.PATCH`

```
1.0.0 = Initial release
1.0.1 = Bug fix (no new features)
1.1.0 = New feature
2.0.0 = Major rewrite
```

### 6.2 Deploy Update to Google Play

```bash
cd typescript/mobile

# Increment version in app.json
# "version": "1.0.1"

# Build new APK
eas build --platform android

# Upload to Play Console
# Release → Production → Create new release
# Upload APK
# Set version code: 2 (must increment each release)
# Version name: 1.0.1
# Release notes: "Fixed login bug"
# Review and publish
```

**Typical update timeline:**
- Manual review: 1-2 hours
- Published: Usually within 4 hours
- Visible in app store: ~2 hours after publish

### 6.3 Common Updates

| Update Type | Version | Reason | Timeline |
|------------|---------|--------|----------|
| Bug fix | 1.0.1 | Crash, missing feature | Same day |
| New feature | 1.1.0 | New draw type | Weekly |
| Backend changes | 1.0.2 | API update | Next release |
| Security fix | 1.0.3 | Critical bug | Urgent |

---

## 🚨 Troubleshooting

### App Won't Build

```bash
# Clean build
cd typescript/mobile
rm -rf node_modules
npm install
expo prebuild --clean

# Try again
eas build --platform android
```

### App Crashes on Startup

```bash
# Check backend URL
echo $API_URL

# Test API connectivity
curl https://api.your-domain.com/health

# Check logs in emulator
adb logcat | grep AppGlückspot
```

### Upload to Play Store Failed

```bash
# Common issues:
1. APK not signed → Re-sign with jarsigner
2. Version code too low → Increment version code
3. App already published → Use new version
4. Certificate expired → Regenerate certificate

# Check Play Console for error message
# Play Console → Release → Production → View errors
```

### Low Ratings / Crashes

**In Play Console:**
1. Go to "Crashes & ANRs"
2. Click on top crash
3. Get stack trace
4. Check if it's backend or frontend issue
5. Deploy fix
6. Build new APK
7. Upload as new release

---

## ✅ Final Deployment Checklist

### Before First Release
- [ ] Backend deployed and API working
- [ ] App builds without errors
- [ ] App tested on emulator
- [ ] App tested on real Android device
- [ ] Google Play Developer Account created
- [ ] Signing key generated and backed up
- [ ] App icon created (512x512 PNG)
- [ ] Screenshots captured (1080x1920)
- [ ] Privacy policy written
- [ ] Play Store listing filled out

### After Release
- [ ] App published to Google Play
- [ ] Check Play Console dashboard daily
- [ ] Monitor crashes & user feedback
- [ ] Fix critical bugs within 24 hours
- [ ] Update app within 1 week if issues found

---

## 📞 Support

**If app won't build:**
- Check `typescript/mobile` build output
- Run `npm run doctor` (if available)
- Check Expo dashboard: https://expo.dev

**If app crashes:**
- Check Google Play Console Crashes tab
- Check backend logs (see DEPLOYMENT_GUIDE.md)
- Test on emulator vs. real device

**If upload fails:**
- Check Play Console error message
- Verify signing key is correct
- Ensure version code incremented

---

## 📈 Next Steps After Launch

1. **Week 1:** Monitor crash reports, respond to reviews
2. **Week 2-4:** Collect user feedback, plan first update
3. **Month 2:** Deploy feature update (new draw type, social features)
4. **Month 3+:** Optimize based on analytics, scale if needed

---

**Last Updated:** 2026-07-19  
**Mobile Ready:** ✅ YES
