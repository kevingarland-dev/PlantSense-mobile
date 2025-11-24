# Quick Start Guide - Build Your App

## The Problem
You're seeing: "TensorFlow Lite native module is not available"

This happens because you're trying to run the app in **Expo Go**, which doesn't support custom native modules like TensorFlow Lite.

## Solution: Create a Development Build

You have **2 options**:

---

## Option 1: EAS Build (Recommended - No Android SDK Needed) ⭐

This builds your app in the cloud - no Android Studio or SDK installation required!

### Steps:

1. **Install EAS CLI:**
   ```powershell
   npm install -g eas-cli
   ```

2. **Login to Expo:**
   ```powershell
   eas login
   ```
   (Create an account at https://expo.dev if you don't have one)

3. **Build for Android:**
   ```powershell
   eas build --platform android --profile development
   ```

4. **Wait for build to complete** (usually 10-15 minutes)

5. **Download and install:**
   - EAS will provide a download link
   - Download the APK file
   - Transfer to your Android device
   - Install the APK (enable "Install from unknown sources" if needed)

6. **Start development server:**
   ```powershell
   npx expo start --dev-client
   ```

7. **Connect to your device:**
   - Scan the QR code with your device's camera
   - Or enter the URL manually in the Expo Dev Client app

---

## Option 2: Local Build (Requires Android SDK)

If you want to build locally, you need Android Studio:

1. **Install Android Studio** from https://developer.android.com/studio

2. **Set up Android SDK** (see ANDROID_SETUP.md for details)

3. **Build and run:**
   ```powershell
   npx expo run:android
   ```

---

## After Building

Once you have the development build installed:

1. **Start the dev server:**
   ```powershell
   npx expo start --dev-client
   ```

2. **Open the app** on your device (it should connect automatically)

3. **Test the plant disease detection!**

---

## Important Notes

- ✅ **EAS Build is free** for development builds
- ✅ **No Android SDK needed** with EAS Build
- ❌ **Expo Go won't work** - you must use a development build
- ✅ **One-time setup** - after building, you can develop normally

---

## Troubleshooting

**Build fails?**
- Make sure you're logged in: `eas login`
- Check your internet connection
- Try again - sometimes builds fail due to temporary issues

**App won't connect?**
- Make sure your phone and computer are on the same WiFi network
- Try restarting the dev server: `npx expo start --dev-client --clear`

**Still having issues?**
- Check the EAS Build dashboard: https://expo.dev/accounts/[your-username]/builds
- Review the build logs for specific errors

