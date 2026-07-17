# 📱 React Native Mobile App Setup

Complete setup guide for the AppGlückspot Native Mobile App

## 🚀 Quick Start

```bash
cd mobile
npm install
npm start
```

Then choose:
- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Press `w` for Web (testing)

## 📦 Project Structure

```
mobile/
├── app/                    # Expo Router screens
│   ├── _layout.tsx        # Root navigation
│   ├── auth/              # Login/Register
│   └── (tabs)/            # Tabbed interface
│       ├── index.tsx      # Home
│       ├── stake.tsx      # Betting
│       ├── winners.tsx    # History
│       ├── profile.tsx    # Profile
│       └── _layout.tsx    # Tab navigation
├── src/
│   ├── api/               # API client (shared!)
│   ├── services/          # Push notifications
│   ├── store/             # Zustand state (shared!)
│   ├── components/        # Reusable components
│   └── types/             # TypeScript types (shared!)
├── app.json               # Expo config
├── package.json
└── tsconfig.json
```

## 🔑 Key Features

✅ **Native Performance** - True native apps, not web wrapped
✅ **Push Notifications** - Firebase + Expo Notifications
✅ **Shared Code** - API client, state, types reused from web
✅ **Offline Support** - Works without internet
✅ **Deep Linking** - App links work across platforms
✅ **Secure Storage** - Tokens stored securely with expo-secure-store

## 🛠️ Development

### Run on iOS Simulator
```bash
npm start
# Press 'i'
```

Requires:
- macOS
- Xcode installed
- Simulator available

### Run on Android Emulator
```bash
npm start
# Press 'a'
```

Requires:
- Android Studio
- Emulator configured
- Java SDK

### Run on Real Device
```bash
npm start
# Scan QR code with Expo Go app
# Or run: expo build
```

## 🔐 Authentication Setup

### 1. Secure Token Storage

```typescript
import * as SecureStore from 'expo-secure-store';

// Save token
await SecureStore.setItemAsync('authToken', token);

// Retrieve token
const token = await SecureStore.getItemAsync('authToken');
```

### 2. API Configuration

Update `.env`:
```
EXPO_PUBLIC_API_URL=http://192.168.1.100:3000/api
```

On physical device, use your computer's IP instead of localhost!

## 🔔 Push Notifications Setup

### Firebase Cloud Messaging (FCM)

1. Create Firebase project
2. Download `google-services.json` (Android)
3. Download `GoogleService-Info.plist` (iOS)
4. Place in app directories

### Expo Push Notifications

1. Build EAS project
2. Get Expo Push Token
3. Send notifications via Expo

```typescript
// In your app
import { notificationsService } from './src/services/notifications.service';

// Initialize
await notificationsService.initialize();

// Send notification
await notificationsService.notifyDrawResult('Daily', true, 100);
```

## 📱 Testing on Device

### iOS
```bash
# Using TestFlight
eas build --platform ios --quality preview
eas submit --platform ios
```

### Android
```bash
# Using Google Play beta
eas build --platform android --quality preview
eas submit --platform android
```

## 🏗️ Building for Production

### iOS
```bash
# Generate app
eas build --platform ios

# Submit to App Store
eas submit --platform ios

# Or manually upload via Xcode
```

Requirements:
- Apple Developer Account ($99/year)
- Certificate signing
- Provisioning profiles

### Android
```bash
# Generate APK/AAB
eas build --platform android

# Submit to Google Play
eas submit --platform android
```

Requirements:
- Google Play Developer Account ($25 one-time)
- Signing key
- Play Store listing

## 🎨 Customization

### App Icon
Replace `assets/icon.png` (1024x1024)

### Splash Screen
Replace `assets/splash.png` (1242x2436)

### App Name
Edit `app.json`:
```json
{
  "expo": {
    "name": "AppGlückspot"
  }
}
```

## 🚨 Common Issues

### Port Already In Use
```bash
# Kill process on port 8081
lsof -ti:8081 | xargs kill -9
npm start
```

### Simulator/Emulator Won't Start
```bash
# iOS
open -a Simulator
xcrun simctl erase all

# Android
emulator -list-avds
emulator -avd <device_name>
```

### API Connection Errors
- Check IP address in `.env`
- Ensure backend is running
- Firewall settings
- Same network for device

### Push Notifications Not Working
- Check permission requests
- Verify Firebase config
- Test with local notifications first
- Check APNs certificate (iOS)
- Check FCM key (Android)

## 📊 Performance Tips

1. **Lazy load screens** - Use React.lazy()
2. **Optimize images** - Compress before adding
3. **Use FlatList** - For long lists
4. **Memoize components** - React.memo()
5. **Debug with Flipper** - Official RN debugger

## 🔗 Deep Linking

Configure routes in `app.json`:
```json
{
  "scheme": "appglueckspot",
  "notification": {
    "icon": "./assets/notification-icon.png"
  }
}
```

Then use:
```
appglueckspot://stake/123
appglueckspot://winners
appglueckspot://profile
```

## 📚 Useful Links

- [Expo Docs](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/)
- [EAS Build](https://docs.expo.dev/build/introduction/)
- [Firebase FCM](https://firebase.google.com/docs/cloud-messaging)

## 🆘 Need Help?

Common resources:
- Expo Discord
- React Native Community
- Stack Overflow with `react-native` tag
- GitHub Issues

## 📦 Dependencies

Core:
- `expo` - Development platform
- `expo-router` - File-based routing
- `react-native` - Core framework
- `expo-notifications` - Push notifications

State & API:
- `zustand` - State management
- `axios` - HTTP client
- `expo-secure-store` - Secure storage

UI:
- `nativewind` - Tailwind for React Native
- `@react-navigation` - Navigation
- Ionicons - Icon set

## ✅ Ready to Deploy!

Once you've completed this setup:

1. Test thoroughly on real devices
2. Build for production
3. Submit to app stores
4. Monitor crash reports
5. Iterate based on feedback

**Happy building! 🚀**
