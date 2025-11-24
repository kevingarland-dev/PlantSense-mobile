# Development Build Setup

This app uses `react-native-fast-tflite` which requires native code. You need to create a development build to run this app.

## Steps to Create a Development Build

### For Android:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Prebuild native code:**
   ```bash
   npx expo prebuild
   ```

3. **Build and run on Android:**
   ```bash
   npx expo run:android
   ```

   Or if you prefer to use Android Studio:
   ```bash
   npx expo prebuild
   # Then open android/ folder in Android Studio and run
   ```

### For iOS:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Prebuild native code:**
   ```bash
   npx expo prebuild
   ```

3. **Install CocoaPods:**
   ```bash
   cd ios
   pod install
   cd ..
   ```

4. **Build and run on iOS:**
   ```bash
   npx expo run:ios
   ```

   Or if you prefer to use Xcode:
   ```bash
   npx expo prebuild
   # Then open ios/ folder in Xcode and run
   ```

## Alternative: Using EAS Build

You can also use Expo Application Services (EAS) to build:

1. **Install EAS CLI:**
   ```bash
   npm install -g eas-cli
   ```

2. **Login:**
   ```bash
   eas login
   ```

3. **Configure:**
   ```bash
   eas build:configure
   ```

4. **Build for Android:**
   ```bash
   eas build --platform android --profile development
   ```

5. **Build for iOS:**
   ```bash
   eas build --platform ios --profile development
   ```

## Important Notes

- **You cannot use Expo Go** for this app because it requires custom native code
- You must create a **development build** using one of the methods above
- After creating the build, you can still use `npx expo start` to start the development server
- The native module will only work in a development or production build, not in Expo Go

## Troubleshooting

If you see the error "Unable to resolve module ../spec/NativeRNTflite":
- Make sure you've run `npx expo prebuild`
- Make sure you're running a development build, not Expo Go
- Try clearing cache: `npx expo start --clear`

