# Android Studio Setup Guide

## Step 1: First Time Android Studio Setup

1. **Open Android Studio** (first launch)

2. **Complete the Setup Wizard:**
   - Choose "Standard" installation
   - Let it download the Android SDK components
   - Wait for everything to install (this may take 10-20 minutes)

3. **Verify SDK Installation:**
   - Go to **Tools > SDK Manager**
   - Make sure these are installed:
     - ✅ Android SDK Platform 33 or higher
     - ✅ Android SDK Build-Tools
     - ✅ Android SDK Command-line Tools
     - ✅ Android SDK Platform-Tools

## Step 2: Set Environment Variables (Important!)

You need to set `ANDROID_HOME` so Expo can find the SDK.

### For PowerShell (Temporary - Current Session Only):

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:PATH += ";$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\tools"
```

### For Permanent Setup (Recommended):

1. **Find your SDK path:**
   - Usually: `C:\Users\YourUsername\AppData\Local\Android\Sdk`
   - Or check in Android Studio: **Tools > SDK Manager** (shows SDK location at top)

2. **Set Environment Variable:**
   - Press `Win + R`, type `sysdm.cpl`, press Enter
   - Go to **Advanced** tab > **Environment Variables**
   - Under **User variables**, click **New**
   - Variable name: `ANDROID_HOME`
   - Variable value: `C:\Users\YourUsername\AppData\Local\Android\Sdk` (your actual path)
   - Click **OK**

3. **Add to PATH:**
   - Still in Environment Variables
   - Find **Path** in User variables, click **Edit**
   - Click **New** and add: `%ANDROID_HOME%\platform-tools`
   - Click **New** and add: `%ANDROID_HOME%\tools`
   - Click **OK** on all dialogs

4. **Restart your terminal/PowerShell** for changes to take effect

5. **Verify it works:**
   ```powershell
   adb version
   ```
   (Should show ADB version, not an error)

## Step 3: Open Your Project in Android Studio

1. **Open Android Studio**

2. **Open the Android folder:**
   - Click **File > Open**
   - Navigate to: `C:\Users\kojoe\OneDrive\Desktop\tflite tester\tflite_test\android`
   - Select the **android** folder (not the parent folder)
   - Click **OK**

3. **Wait for Gradle Sync:**
   - Android Studio will automatically sync Gradle
   - This may take a few minutes the first time
   - Look for "Gradle sync completed" at the bottom

## Step 4: Create an Android Virtual Device (AVD)

1. **Open Device Manager:**
   - Click **Tools > Device Manager** (or the phone icon in toolbar)

2. **Create Virtual Device:**
   - Click **Create Device**
   - Select a device (e.g., **Pixel 5**)
   - Click **Next**

3. **Select System Image:**
   - Choose **Android 13 (Tiramisu)** or latest available
   - Click **Download** if needed (may take a while)
   - Click **Next**

4. **Finish Setup:**
   - Review settings
   - Click **Finish**

## Step 5: Build and Run from Android Studio

### Option A: Run from Android Studio

1. **Select your AVD:**
   - In the toolbar, click the device dropdown
   - Select your virtual device

2. **Run the app:**
   - Click the green **Run** button (▶️) in toolbar
   - Or press `Shift + F10`
   - Wait for build to complete (first build takes 5-10 minutes)

3. **The emulator will start** and your app will install automatically

### Option B: Run from Command Line (Recommended for Expo)

1. **Start the Expo dev server** in a terminal:
   ```powershell
   cd "C:\Users\kojoe\OneDrive\Desktop\tflite tester\tflite_test"
   npx expo start --dev-client
   ```

2. **In another terminal, run Android:**
   ```powershell
   cd "C:\Users\kojoe\OneDrive\Desktop\tflite tester\tflite_test"
   npx expo run:android
   ```

3. **This will:**
   - Build the app
   - Install on your emulator/device
   - Connect to the Expo dev server

## Step 6: Connect Physical Device (Optional)

If you want to test on a real Android phone:

1. **Enable Developer Options:**
   - Go to **Settings > About Phone**
   - Tap **Build Number** 7 times

2. **Enable USB Debugging:**
   - Go to **Settings > Developer Options**
   - Enable **USB Debugging**

3. **Connect via USB:**
   - Connect phone to computer
   - On phone, allow USB debugging when prompted

4. **Verify connection:**
   ```powershell
   adb devices
   ```
   (Should show your device)

5. **Run the app:**
   ```powershell
   npx expo run:android
   ```

## Troubleshooting

### "SDK location not found"
- Make sure you set `ANDROID_HOME` environment variable
- Restart your terminal after setting it

### "Gradle sync failed"
- Check internet connection
- Try: **File > Invalidate Caches > Invalidate and Restart**

### "Build failed"
- Make sure you have Android SDK Platform 33+ installed
- Check **Tools > SDK Manager**

### "adb not found"
- Make sure `%ANDROID_HOME%\platform-tools` is in your PATH
- Restart terminal after adding to PATH

### App builds but crashes
- Check Logcat in Android Studio (bottom panel)
- Make sure you're running with dev client: `npx expo start --dev-client`

## Quick Reference

**Project location:**
```
C:\Users\kojoe\OneDrive\Desktop\tflite tester\tflite_test\android
```

**SDK location (usually):**
```
C:\Users\kojoe\AppData\Local\Android\Sdk
```

**Useful commands:**
```powershell
# Check ADB
adb devices

# Run app
npx expo run:android

# Start dev server
npx expo start --dev-client
```

