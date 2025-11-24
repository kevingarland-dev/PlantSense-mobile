# Android Development Setup

## Install Android Studio

1. **Download Android Studio:**
   - Go to https://developer.android.com/studio
   - Download and install Android Studio

2. **Install Android SDK:**
   - Open Android Studio
   - Go to **Tools > SDK Manager**
   - Install:
     - Android SDK Platform 33 or higher
     - Android SDK Build-Tools
     - Android SDK Command-line Tools

3. **Set Environment Variables:**
   
   **For PowerShell (temporary):**
   ```powershell
   $env:ANDROID_HOME = "C:\Users\$env:USERNAME\AppData\Local\Android\Sdk"
   $env:PATH += ";$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\tools"
   ```

   **For permanent setup (Windows):**
   - Open System Properties > Environment Variables
   - Add new variable:
     - Name: `ANDROID_HOME`
     - Value: `C:\Users\YourUsername\AppData\Local\Android\Sdk`
   - Edit `Path` variable and add:
     - `%ANDROID_HOME%\platform-tools`
     - `%ANDROID_HOME%\tools`

4. **Verify Installation:**
   ```powershell
   adb version
   ```

5. **Create an Android Virtual Device (AVD):**
   - Open Android Studio
   - Go to **Tools > Device Manager**
   - Click **Create Device**
   - Select a device (e.g., Pixel 5)
   - Download and select a system image (e.g., Android 13)
   - Finish setup

6. **Run the app:**
   ```powershell
   npx expo run:android
   ```

## Alternative: Use Physical Device

1. **Enable Developer Options on your Android phone:**
   - Go to Settings > About Phone
   - Tap "Build Number" 7 times

2. **Enable USB Debugging:**
   - Go to Settings > Developer Options
   - Enable "USB Debugging"

3. **Connect your phone via USB**

4. **Verify connection:**
   ```powershell
   adb devices
   ```

5. **Run the app:**
   ```powershell
   npx expo run:android
   ```

## Alternative: Use EAS Build (Cloud Build)

If you don't want to install Android Studio, you can use Expo's cloud build service:

1. **Install EAS CLI:**
   ```powershell
   npm install -g eas-cli
   ```

2. **Login:**
   ```powershell
   eas login
   ```

3. **Configure:**
   ```powershell
   eas build:configure
   ```

4. **Build for Android:**
   ```powershell
   eas build --platform android --profile development
   ```

5. **Install on device:**
   - EAS will provide a download link
   - Download and install the APK on your Android device

